"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Student } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { Card, CardContent } from "../ui/card";

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "Name must be at least 2 characters."),
  rollNumber: z.string().min(1, "Roll number is required."),
  class: z.string().min(1, "Class is required."),
  referencePhotos: z.array(z.string()).min(1, "At least one photo is required.").max(4, "You can upload a maximum of 4 photos."),
});

type FormValues = z.infer<typeof formSchema>;

interface StudentFormProps {
  student?: Student;
  setOpen: (open: boolean) => void;
  onSave: (data: FormValues) => void;
}

export function StudentForm({ student, setOpen, onSave }: StudentFormProps) {
  const { toast } = useToast();
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: student?.id,
      name: student?.name ?? "",
      rollNumber: student?.rollNumber ?? "",
      class: student?.class ?? "",
      referencePhotos: student?.referencePhotos ?? (student ? [student.referencePhotoUrl] : []),
    },
  });

  useEffect(() => {
    if (student) {
        const photos = student.referencePhotos ?? [student.referencePhotoUrl];
        form.reset({
            id: student.id,
            name: student.name,
            rollNumber: student.rollNumber,
            class: student.class,
            referencePhotos: photos
        });
        setPhotoPreviews(photos);
    } else {
        form.reset({
            name: "",
            rollNumber: "",
            class: "",
            referencePhotos: [],
        });
        setPhotoPreviews([]);
    }
  }, [student, form]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const currentPhotosCount = form.getValues('referencePhotos').length;
    if (files.length + currentPhotosCount > 4) {
      toast({
        variant: "destructive",
        title: "Maximum photos reached",
        description: "You can only upload up to 4 photos in total.",
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const fileToDataUri = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    try {
      const newPhotoDataUris = await Promise.all(Array.from(files).map(fileToDataUri));
      
      const updatedPhotos = [...form.getValues('referencePhotos'), ...newPhotoDataUris];
      form.setValue('referencePhotos', updatedPhotos, { shouldValidate: true });

      const newPhotoPreviews = newPhotoDataUris.map(dataUri => {
        // For previews, we can just use the data URIs directly
        return dataUri;
      });
      setPhotoPreviews(prev => [...prev, ...newPhotoPreviews]);

    } catch (error) {
      console.error("Error processing files:", error);
      toast({
        variant: "destructive",
        title: "File Read Error",
        description: "There was an issue reading one or more of the selected files.",
      });
    }


    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  const removePhoto = (index: number) => {
    const updatedPhotos = form.getValues('referencePhotos').filter((_, i) => i !== index);
    form.setValue('referencePhotos', updatedPhotos, { shouldValidate: true });

    const updatedPreviews = photoPreviews.filter((_, i) => i !== index);
    setPhotoPreviews(updatedPreviews);
    
    const url = photoPreviews[index];
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  };
  
   useEffect(() => {
    return () => {
      photoPreviews.forEach(url => {
        if(url.startsWith('blob:')) {
            URL.revokeObjectURL(url)
        }
      });
    };
  }, [photoPreviews]);


  function onSubmit(values: FormValues) {
    onSave(values);
    toast({
      title: `Student ${student ? 'updated' : 'added'} successfully!`,
      description: `${values.name} has been saved.`,
    });
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Priya Singh" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="rollNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Roll Number</FormLabel>
              <FormControl>
                <Input placeholder="S001" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="class"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Class</FormLabel>
              <FormControl>
                <Input placeholder="5th" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
            control={form.control}
            name="referencePhotos"
            render={() => (
                <FormItem>
                    <FormLabel>Reference Photos</FormLabel>
                     <Card>
                        <CardContent className="p-4 space-y-4">
                             <Input 
                                id="reference-photos-upload"
                                type="file" 
                                accept="image/*" 
                                multiple
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <Button type="button" onClick={() => fileInputRef.current?.click()} className="w-full" variant="outline" disabled={form.watch('referencePhotos').length >= 4}>
                                <Upload className="mr-2 h-4 w-4" /> Upload Photos ({form.watch('referencePhotos').length}/4)
                            </Button>
                            
                            {photoPreviews.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium mb-2">Photo Previews</h4>
                                    <div className="grid grid-cols-4 gap-2">
                                        {photoPreviews.map((photo, index) => (
                                            <div key={index} className="relative w-full aspect-square">
                                                <Image src={photo} alt={`Reference photo preview ${index + 1}`} width={64} height={64} className="rounded-md object-cover w-full h-full" />
                                                <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-5 w-5 z-10" onClick={() => removePhoto(index)}>
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                     <FormMessage />
                </FormItem>
            )}
        />


        <Button type="submit" className="w-full">
          {student ? "Save Changes" : "Add Student"}
        </Button>
      </form>
    </Form>
  );
}
