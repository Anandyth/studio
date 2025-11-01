'use server';

/**
 * @fileOverview Predicts crop yield based on historical and real-time image data.
 *
 * - predictCropYield - Predicts crop yield.
 * - PredictCropYieldInput - The input type for the predictCropYield function.
 * - PredictCropYieldOutput - The return type for the predictCropYield function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictCropYieldInputSchema = z.object({
  historicalImageDataUri: z
    .string()
    .describe(
      "Historical image data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  realtimeImageDataUri: z
    .string()
    .describe(
      "Real-time image data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  cropType: z.string().describe('The type of crop.'),
  location: z.string().describe('The location of the field.'),
  plantingDate: z.string().describe('The planting date of the crop.'),
});
export type PredictCropYieldInput = z.infer<typeof PredictCropYieldInputSchema>;

const PredictCropYieldOutputSchema = z.object({
  predictedYield: z.number().describe('The predicted crop yield in tons per hectare.'),
  confidence: z.number().describe('The confidence level of the prediction (0-1).'),
  factors: z.array(z.string()).describe('The key factors influencing the prediction.'),
});
export type PredictCropYieldOutput = z.infer<typeof PredictCropYieldOutputSchema>;

export async function predictCropYield(input: PredictCropYieldInput): Promise<PredictCropYieldOutput> {
  return predictCropYieldFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictCropYieldPrompt',
  input: {schema: PredictCropYieldInputSchema},
  output: {schema: PredictCropYieldOutputSchema},
  prompt: `You are an expert agricultural advisor. Based on the historical and real-time image data, crop type, location and planting date, predict the crop yield.

Crop Type: {{{cropType}}}
Location: {{{location}}}
Planting Date: {{{plantingDate}}}

Historical Image Data: {{media url=historicalImageDataUri}}
Real-time Image Data: {{media url=realtimeImageDataUri}}

Consider factors like weather patterns, soil conditions, and potential risks.

Output the predicted yield in tons per hectare, the confidence level (0-1), and key factors influencing the prediction.
`,
});

const predictCropYieldFlow = ai.defineFlow(
  {
    name: 'predictCropYieldFlow',
    inputSchema: PredictCropYieldInputSchema,
    outputSchema: PredictCropYieldOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
