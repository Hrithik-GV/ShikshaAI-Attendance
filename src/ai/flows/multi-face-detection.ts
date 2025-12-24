'use server';

/**
 * @fileOverview An AI agent for detecting multiple faces in an image and counting them.
 *
 * - multiFaceDetection - A function that handles the face detection process.
 * - MultiFaceDetectionInput - The input type for the multiFaceDetection function.
 * - MultiFaceDetectionOutput - The return type for the multiFaceDetection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MultiFaceDetectionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo containing multiple faces, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type MultiFaceDetectionInput = z.infer<typeof MultiFaceDetectionInputSchema>;

const MultiFaceDetectionOutputSchema = z.object({
  faceCount: z
    .number()
    .describe('The number of faces detected in the image.'),
});
export type MultiFaceDetectionOutput = z.infer<typeof MultiFaceDetectionOutputSchema>;

export async function multiFaceDetection(
  input: MultiFaceDetectionInput
): Promise<MultiFaceDetectionOutput> {
  return multiFaceDetectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'multiFaceDetectionPrompt',
  input: {schema: MultiFaceDetectionInputSchema},
  output: {schema: MultiFaceDetectionOutputSchema},
  prompt: `You are an AI that analyzes images to detect the number of faces present.

  Given the following image, determine the number of faces present.

  Image: {{media url=photoDataUri}}

  Return ONLY a number representing the count of the faces. Do not include any other text.`, // Enforce numeric output
});

const multiFaceDetectionFlow = ai.defineFlow(
  {
    name: 'multiFaceDetectionFlow',
    inputSchema: MultiFaceDetectionInputSchema,
    outputSchema: MultiFaceDetectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // Attempt to directly convert the output to a number
    const faceCount = Number(output);

    // Check if the conversion was successful (i.e., the output is a valid number)
    if (isNaN(faceCount)) {
      throw new Error(
        `Could not determine face count from the image.`
      );
    }

    return {faceCount};
  }
);
