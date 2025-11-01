'use server';
/**
 * @fileOverview This file defines a Genkit flow for detecting crop anomalies in images.
 *
 * - detectCropAnomalies - A function that takes an image of crops and returns a diagnosis of potential anomalies.
 * - DetectCropAnomaliesInput - The input type for the detectCropAnomalies function.
 * - DetectCropAnomaliesOutput - The return type for the detectCropAnomalies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectCropAnomaliesInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of crops, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectCropAnomaliesInput = z.infer<typeof DetectCropAnomaliesInputSchema>;

const DetectCropAnomaliesOutputSchema = z.object({
  anomalies: z
    .array(z.string())
    .describe('A list of detected anomalies in the crop image, such as pests, diseases, or nutrient deficiencies.'),
  confidenceScores: z
    .array(z.number())
    .describe('A list of confidence scores (0-1) corresponding to each detected anomaly.'),
  diagnosis: z.string().describe('A summary diagnosis of the crop health based on detected anomalies.'),
});
export type DetectCropAnomaliesOutput = z.infer<typeof DetectCropAnomaliesOutputSchema>;

export async function detectCropAnomalies(input: DetectCropAnomaliesInput): Promise<DetectCropAnomaliesOutput> {
  return detectCropAnomaliesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectCropAnomaliesPrompt',
  input: {schema: DetectCropAnomaliesInputSchema},
  output: {schema: DetectCropAnomaliesOutputSchema},
  prompt: `You are an expert in plant pathology and entomology. Your task is to analyze the provided image of crops and detect any anomalies, such as pests, diseases, or nutrient deficiencies.

  Provide a list of detected anomalies and their corresponding confidence scores. Also, provide a summary diagnosis of the crop health based on the detected anomalies.

  Analyze the following crop image:
  {{media url=photoDataUri}}
  `,
});

const detectCropAnomaliesFlow = ai.defineFlow(
  {
    name: 'detectCropAnomaliesFlow',
    inputSchema: DetectCropAnomaliesInputSchema,
    outputSchema: DetectCropAnomaliesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
