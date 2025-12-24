
'use server';

/**
 * @fileOverview A face recognition attendance AI agent.
 *
 * - faceRecognitionAttendance - A function that handles the face recognition attendance process.
 * - FaceRecognitionAttendanceInput - The input type for the faceRecognitionAttendance function.
 * - FaceRecognitionAttendanceOutput - The return type for the faceRecognitionAttendance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StudentWithPhotosSchema = z.object({
  id: z.string(),
  name: z.string(),
  referencePhotos: z.array(
    z.string().describe(
      "A reference photo of the student, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    )
  ).describe('An array of reference photos for this specific student.'),
});

const FaceRecognitionAttendanceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo from the device's camera, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  studentsWithPhotos: z.array(StudentWithPhotosSchema).describe('A list of all students, each with their reference photos.'),
});
export type FaceRecognitionAttendanceInput = z.infer<
  typeof FaceRecognitionAttendanceInputSchema
>;

const DetectedStudentSchema = z.object({
  name: z.string().describe('The name of the student present.'),
});

const FaceRecognitionAttendanceOutputSchema = z.object({
  presentStudents: z
    .array(DetectedStudentSchema)
    .describe('A list of students present in the photo.'),
});
export type FaceRecognitionAttendanceOutput = z.infer<
  typeof FaceRecognitionAttendanceOutputSchema
>;

export async function faceRecognitionAttendance(
  input: FaceRecognitionAttendanceInput
): Promise<FaceRecognitionAttendanceOutput> {
  return faceRecognitionAttendanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'faceRecognitionAttendancePrompt',
  input: {schema: FaceRecognitionAttendanceInputSchema},
  output: {schema: FaceRecognitionAttendanceOutputSchema},
  prompt: `You are an AI attendance agent that uses face recognition to determine which students are present.

You will be provided a live camera feed photo, and a list of all enrolled students. Each student object contains their ID, name, and an array of their reference photos.

Your task is to identify which of the students are present in the live camera feed photo.

Compare the faces in the live camera feed with each student's set of reference photos. Take into account that the camera might be blurry or partially obstructed. You should try to identify the students even if the camera isn't clear. Make sure you are not double-counting anyone.

Live Camera Feed Photo: {{media url=photoDataUri}}

Enrolled Students and their Reference Photos:
{{#each studentsWithPhotos}}
- Student Name: {{this.name}} (ID: {{this.id}})
  Reference Photos: {{#each this.referencePhotos}}{{media url=this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}

Output a list of the students who are present.`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
    ],
  },
});

const faceRecognitionAttendanceFlow = ai.defineFlow(
  {
    name: 'faceRecognitionAttendanceFlow',
    inputSchema: FaceRecognitionAttendanceInputSchema,
    outputSchema: FaceRecognitionAttendanceOutputSchema,
  },
  async input => {
    if (!input.studentsWithPhotos || input.studentsWithPhotos.length === 0) {
      return { presentStudents: [] };
    }
    
    // Ensure there's at least one photo across all students
    const hasAnyPhoto = input.studentsWithPhotos.some(s => s.referencePhotos && s.referencePhotos.length > 0);
    if (!hasAnyPhoto) {
      return { presentStudents: [] };
    }


    const {output} = await prompt(input);
    if (!output) {
      return {presentStudents: []};
    }
    return output;
  }
);
