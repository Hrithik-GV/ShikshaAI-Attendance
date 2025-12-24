"use client";
import { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { multiFaceDetection } from "@/ai/flows/multi-face-detection";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users } from "lucide-react";

export function MultiFaceDetectionCard() {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageData, setImageData] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [faceCount, setFaceCount] = useState<number | null>(null);
    const { toast } = useToast();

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
                setFaceCount(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAnalyze = async () => {
        if (!imageData) {
            toast({
                title: "No image selected",
                description: "Please select an image to analyze.",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        setFaceCount(null);
        try {
            const result = await multiFaceDetection({ photoDataUri: imageData });
            setFaceCount(result.faceCount);
            toast({
                title: "Analysis Complete",
                description: `Found ${result.faceCount} face(s) in the image.`,
            });
        } catch (error) {
            console.error(error);
            toast({
                title: "Analysis Failed",
                description: "Could not process the image. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Multi-face Detection</CardTitle>
                <CardDescription>Upload a class photo to count the number of students present.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="w-full h-64 border-2 border-dashed rounded-lg flex items-center justify-center bg-muted/40 overflow-hidden">
                    {imagePreview ? (
                        <Image src={imagePreview} alt="Class photo preview" width={256} height={256} className="object-contain max-h-full h-auto w-auto" data-ai-hint="classroom students" />
                    ) : (
                        <div className="text-center text-muted-foreground p-4">
                            <Users className="mx-auto h-12 w-12" />
                            <p className="mt-2">Image preview will appear here</p>
                        </div>
                    )}
                </div>
                <Input id="multi-face-photo" type="file" accept="image/*" onChange={handleFileChange} />
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <Button onClick={handleAnalyze} disabled={isLoading || !imageData} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Analyze Photo
                </Button>
                {faceCount !== null && (
                    <div className="text-lg font-semibold w-full text-center p-4 bg-primary/10 text-primary rounded-md">
                        Detected {faceCount} student(s).
                    </div>
                )}
            </CardFooter>
        </Card>
    );
}
