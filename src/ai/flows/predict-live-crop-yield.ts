'use server';

/**
 * @fileOverview Predicts crop yield based on a live image.
 *
 * - predictLiveCropYield - Predicts crop yield from a live photo.
 * - PredictLiveCropYieldInput - The input type for the predictLiveCropYield function.
 * - PredictLiveCropYieldOutput - The return type for the predictLiveCropYield function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictLiveCropYieldInputSchema = z.object({
  liveImageDataUri: z
    .string()
    .describe(
      "Live image data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  cropType: z.string().describe('The type of crop.'),
  location: z.string().describe('The location of the field.'),
});
export type PredictLiveCropYieldInput = z.infer<typeof PredictLiveCropYieldInputSchema>;

const PredictLiveCropYieldOutputSchema = z.object({
  predictedYield: z.number().describe('The predicted crop yield in tons per hectare.'),
  confidence: z.number().describe('The confidence level of the prediction (0-1).'),
  factors: z.array(z.string()).describe('The key factors influencing the prediction.'),
});
export type PredictLiveCropYieldOutput = z.infer<typeof PredictLiveCropYieldOutputSchema>;

export async function predictLiveCropYield(input: PredictLiveCropYieldInput): Promise<PredictLiveCropYieldOutput> {
  return predictLiveCropYieldFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictLiveCropYieldPrompt',
  input: {schema: PredictLiveCropYieldInputSchema},
  output: {schema: PredictLiveCropYieldOutputSchema},
  prompt: `You are an expert agricultural advisor. Based on the provided live image of a crop, its type, and location, predict the crop yield.

Crop Type: {{{cropType}}}
Location: {{{location}}}

Live Image Data: {{media url=liveImageDataUri}}

Infer the current growth stage and health from the image. Consider typical weather patterns and soil conditions for the location to make your prediction. Assume planting date was typical for the crop and location.

Output the predicted yield in tons per hectare, the confidence level (0-1), and key factors influencing the prediction.
`,
});

const predictLiveCropYieldFlow = ai.defineFlow(
  {
    name: 'predictLiveCropYieldFlow',
    inputSchema: PredictLiveCropYieldInputSchema,
    outputSchema: PredictLiveCropYieldOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
