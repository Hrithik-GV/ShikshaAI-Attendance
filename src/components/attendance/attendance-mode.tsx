
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2, Camera, UserCheck, SquareX, X, Users } from "lucide-react";
import { faceRecognitionAttendance, FaceRecognitionAttendanceOutput } from "@/ai/flows/face-recognition-attendance";
import { useStudents } from "@/hooks/use-students.tsx";
import Link from "next/link";
import { ScrollArea } from "../ui/scroll-area";
import { useAttendance } from "@/hooks/use-attendance";
import { format } from "date-fns";

const fetchImageAsDataURI = async (url: string) => {
    if (!url) return "";
    try {
        const fullUrl = url.startsWith('http') || url.startsWith('data:') ? url : `${window.location.origin}${url}`;
        const response = await fetch(fullUrl);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const blob = await response.blob();
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.error(`Failed to fetch image from ${url}`, error);
        return ""; // Return empty string on failure
    }
};

type PresentStudent = {
    name: string;
    time: string;
};

type StudentWithDataUris = {
    id: string;
    name: string;
    referencePhotos: string[];
};

export function AttendanceMode() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [presentStudentsList, setPresentStudentsList] = useState<PresentStudent[]>([]);
    const [studentsWithPhotos, setStudentsWithPhotos] = useState<StudentWithDataUris[]>([]);
    const { toast } = useToast();
    const { students } = useStudents();
    const { addAttendanceRecord } = useAttendance();
    const [areReferencesLoaded, setAreReferencesLoaded] = useState(false);

    useEffect(() => {
        const loadReferencePhotos = async () => {
            if (students.length === 0) {
                setAreReferencesLoaded(true);
                return;
            }

            const studentsWithDataUris = await Promise.all(
                students.map(async (student) => {
                    const photoUrls = student.referencePhotos || [student.referencePhotoUrl];
                    const dataUris = await Promise.all(
                        photoUrls.map(url => url && (url.startsWith('data:') ? url : fetchImageAsDataURI(url)))
                    );
                    return {
                        id: student.id,
                        name: student.name,
                        referencePhotos: dataUris.filter(uri => uri) as string[],
                    };
                })
            );
            
            setStudentsWithPhotos(studentsWithDataUris);
            setAreReferencesLoaded(true);
        };

        loadReferencePhotos();
    }, [students]);

    useEffect(() => {
        const getCameraPermission = async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({video: true});
            setHasCameraPermission(true);
    
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            if (error instanceof DOMException && error.name === "NotAllowedError") {
                toast({
                  variant: 'destructive',
                  title: 'Camera Access Denied',
                  description: 'Please enable camera permissions in your browser settings to use this app.',
                });
            }
          }
        };
    
        getCameraPermission();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
      }, [toast]);
    
    const captureFrame = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return null;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        if (video.videoWidth === 0 || video.videoHeight === 0) {
            console.warn("Video dimensions are not available yet.");
            return null;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const context = canvas.getContext('2d');
        if (!context) return null;
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg');
    }, []);

    const runAttendanceCheck = useCallback(async () => {
        if (isLoading || !areReferencesLoaded || studentsWithPhotos.length === 0) return;

        const hasAnyPhoto = studentsWithPhotos.some(s => s.referencePhotos.length > 0);
        if (!hasAnyPhoto) {
            return; // No need to run AI if there are no photos to compare against
        }

        const imageDataUri = captureFrame();
        if (!imageDataUri) {
            console.error("Could not capture frame. Video may not be ready.");
            return;
        }

        setIsLoading(true);
        try {
            const result = await faceRecognitionAttendance({
                photoDataUri: imageDataUri,
                studentsWithPhotos: studentsWithPhotos,
            });
            const now = new Date();
            const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const date = format(now, 'yyyy-MM-dd');
            
            const newlyDetectedStudents = result.presentStudents.filter(
                detected => !presentStudentsList.some(present => present.name === detected.name)
            );

            if (newlyDetectedStudents.length > 0) {
                 setPresentStudentsList(prev => [...prev, ...newlyDetectedStudents.map(s => ({ name: s.name, time }))]);
                 newlyDetectedStudents.forEach(student => {
                     addAttendanceRecord({ studentName: student.name, date, status: 'Present' });
                 });
                 toast({
                    title: "New Student(s) Detected",
                    description: `${newlyDetectedStudents.map(s => s.name).join(', ')} marked as present.`,
                });
            }

        } catch (error) {
            console.error("Attendance check failed", error);
            toast({
                variant: 'destructive',
                title: "Scan Failed",
                description: "Could not process the camera frame.",
            });
        } finally {
            setIsLoading(false);
        }
    }, [captureFrame, isLoading, toast, studentsWithPhotos, presentStudentsList, addAttendanceRecord, areReferencesLoaded]);

    useEffect(() => {
        let intervalId: NodeJS.Timeout | null = null;
        if (isScanning && hasCameraPermission) {
            runAttendanceCheck(); // Run immediately
            intervalId = setInterval(runAttendanceCheck, 10000); // Then every 10 seconds
        }

        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [isScanning, runAttendanceCheck, hasCameraPermission]);

    const handleStartScanning = () => {
        setPresentStudentsList([]); // Reset list on new session
        setIsScanning(true);
    };

    const handleStopScanning = () => {
        setIsScanning(false);
    };
    
    const getScanningMessage = () => {
        if (!isScanning) {
            return "Start scanning to see present students.";
        }
        if (!areReferencesLoaded) {
            return "Loading student references...";
        }
        if (students.length === 0) {
            return "No students have been added to the system.";
        }
        const hasAnyPhoto = studentsWithPhotos.some(s => s.referencePhotos.length > 0);
        if (!hasAnyPhoto) {
            return "No reference photos found. Please add photos to students.";
        }
        return "Scanning for students...";
    };

    return (
         <div className="relative w-full h-full flex flex-col">
            <div className="absolute top-4 right-4 z-10">
                <Button asChild variant="secondary">
                    <Link href="/dashboard/attendance">
                        <X className="mr-2 h-4 w-4" /> Close
                    </Link>
                </Button>
            </div>
            <div className="flex-grow bg-black flex items-center justify-center relative">
                <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />

                {hasCameraPermission === null && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                        <Loader2 className="h-8 w-8 animate-spin mb-2" />
                        <p>Requesting camera permission...</p>
                    </div>
                )}
                
                {isLoading && isScanning && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 text-white animate-spin" />
                    </div>
                )}
            </div>
             <div className="flex-shrink-0 bg-background border-t p-4 md:p-6">
                <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                        <div>
                            <h1 className="text-2xl font-bold">Continuous Attendance Mode</h1>
                            <p className="text-muted-foreground">The system periodically captures images to mark attendance.</p>
                        </div>
                         {hasCameraPermission === false && (
                            <Alert variant="destructive">
                                <Camera className="h-4 w-4" />
                                <AlertTitle>Camera Access Denied</AlertTitle>
                                <AlertDescription>
                                    Please allow camera access in your browser settings to use this feature.
                                </AlertDescription>
                            </Alert>
                        )}
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-base font-semibold">Present Students ({presentStudentsList.length})</CardTitle>
                                <Users className="h-5 w-5 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-28">
                                {presentStudentsList.length > 0 ? (
                                    <ul className="space-y-2 text-sm">
                                        {presentStudentsList.map((student, index) => (
                                            <li key={index} className="flex justify-between">
                                                <span>{student.name}</span>
                                                <span className="text-muted-foreground">{student.time}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-center text-muted-foreground h-full flex items-center justify-center">
                                       {getScanningMessage()}
                                    </p>
                                )}
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="space-y-4">
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:grid-cols-1">
                            {!isScanning ? (
                                <Button onClick={handleStartScanning} disabled={!hasCameraPermission || !areReferencesLoaded} size="lg" className="w-full">
                                     <UserCheck className="mr-2" />
                                    Start Scanning
                                </Button>
                            ) : (
                                <Button onClick={handleStopScanning} variant="destructive" size="lg" className="w-full">
                                     <SquareX className="mr-2" /> Stop Scanning
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

    