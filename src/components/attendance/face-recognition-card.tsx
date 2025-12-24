
"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { faceRecognitionAttendance, FaceRecognitionAttendanceOutput } from "@/ai/flows/face-recognition-attendance";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { useStudents } from "@/hooks/use-students";
import { format } from "date-fns";
import type { Student } from "@/lib/types";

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
        return "";
    }
};

type ScanResult = {
    students: FaceRecognitionAttendanceOutput['presentStudents'];
    time: string;
    date: string;
};

type StudentWithDataUris = {
    id: string;
    name: string;
    referencePhotos: string[];
};

export function FaceRecognitionCard() {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageData, setImageData] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [studentsWithPhotos, setStudentsWithPhotos] = useState<StudentWithDataUris[]>([]);
    const { toast } = useToast();
    const { students } = useStudents();
    const [areReferencesLoaded, setAreReferencesLoaded] = useState(false);

    useEffect(() => {
        const loadReferencePhotos = async () => {
            setAreReferencesLoaded(false);
            if (students.length === 0) {
                setAreReferencesLoaded(true);
                return;
            }

            const studentsWithDataUris = await Promise.all(
                students.map(async (student: Student) => {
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

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                if (imagePreview) {
                    URL.revokeObjectURL(imagePreview);
                }
                setImagePreview(URL.createObjectURL(file));
                setImageData(dataUrl);
                setResult(null);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleTakeAttendance = async () => {
        if (!imageData) {
            toast({ variant: "destructive", title: "No image provided." });
            return;
        }

        const hasAnyPhoto = studentsWithPhotos.some(s => s.referencePhotos.length > 0);
        if (students.length === 0 || !hasAnyPhoto) {
            toast({
                variant: "destructive",
                title: "No Students or Photos",
                description: "Please add students and their reference photos to use face recognition.",
            });
            return;
        }

        setIsLoading(true);
        setResult(null);
        try {
            const attendanceResult = await faceRecognitionAttendance({
                photoDataUri: imageData,
                studentsWithPhotos: studentsWithPhotos,
            });

            const now = new Date();
            const newResult: ScanResult = {
                students: attendanceResult.presentStudents,
                time: format(now, "p"),
                date: format(now, "PPP")
            };
            setResult(newResult);

            toast({
                title: "Attendance Taken",
                description: `${newResult.students.length} student(s) marked as present.`,
            });
        } catch (error) {
            console.error(error);
            toast({
                title: "Attendance Failed",
                description: "Could not process attendance. Please ensure the uploaded photo is clear.",
                variant: "destructive",
                duration: 9000,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Face Recognition Attendance</CardTitle>
                <CardDescription>Upload a photo to automatically mark attendance by recognizing faces.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="w-full h-64 border-2 border-dashed rounded-lg flex items-center justify-center bg-muted/40 overflow-hidden">
                    {imagePreview ? (
                        <Image src={imagePreview} alt="Attendance photo preview" width={256} height={256} className="object-contain max-h-full h-auto w-auto" data-ai-hint="classroom students" />
                    ) : (
                        <div className="text-center text-muted-foreground p-4">
                            <UserCheck className="mx-auto h-12 w-12" />
                            <p className="mt-2">Attendance photo preview</p>
                        </div>
                    )}
                </div>
                <Input id="face-rec-photo" type="file" accept="image/*" onChange={handleFileChange} />
                <div>
                  <h4 className="text-sm font-medium mb-2">Reference Students</h4>
                  <TooltipProvider>
                    <div className="flex flex-wrap gap-2">
                      {students.map(s => (
                        <Tooltip key={s.name}>
                          <TooltipTrigger>
                            <Image src={s.referencePhotoUrl} width={40} height={40} className="rounded-full border-2 border-white" alt={s.name} data-ai-hint="student portrait" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{s.name}</p>
                          </TooltipContent>
                        </Tooltip>
                      ))}
                    </div>
                  </TooltipProvider>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <Button onClick={handleTakeAttendance} disabled={isLoading || !imageData || !areReferencesLoaded} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserCheck className="mr-2 h-4 w-4" />}
                    Take Attendance
                </Button>
                {result && (
                    <div className="text-sm w-full p-4 bg-accent/10 text-accent-foreground rounded-md">
                       <h4 className="font-semibold mb-2">Attendance Result:</h4>
                       <p className="mb-2">Date: {result.date} at {result.time}</p>
                        {result.students.length > 0 ? (
                            <ul className="list-disc list-inside space-y-1">
                                {result.students.map((student, index) => (
                                    <li key={index}>{student.name}</li>
                                ))}
                            </ul>
                        ) : (
                            <p>No students were recognized in the photo.</p>
                        )}
                    </div>
                )}
            </CardFooter>
        </Card>
    );
}

    