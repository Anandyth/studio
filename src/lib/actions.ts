'use server';

import { detectCropAnomalies as detectCropAnomaliesFlow, DetectCropAnomaliesInput } from '@/ai/flows/detect-crop-anomalies';
import { predictCropYield as predictCropYieldFlow, PredictCropYieldInput } from '@/ai/flows/predict-crop-yield';
import { predictLiveCropYield as predictLiveCropYieldFlow, PredictLiveCropYieldInput } from '@/ai/flows/predict-live-crop-yield';

export async function detectCropAnomalies(input: DetectCropAnomaliesInput) {
  try {
    const result = await detectCropAnomaliesFlow(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in detectCropAnomalies action:', error);
    return { success: false, error: 'An unexpected error occurred while analyzing the image. Please try again.' };
  }
}

export async function predictCropYield(input: PredictCropYieldInput) {
    try {
      const result = await predictCropYieldFlow(input);
      return { success: true, data: result };
    } catch (error) {
      console.error('Error in predictCropYield action:', error);
      return { success: false, error: 'An unexpected error occurred while predicting the yield. Please try again.' };
    }
  }

export async function predictLiveCropYield(input: PredictLiveCropYieldInput) {
    try {
      const result = await predictLiveCropYieldFlow(input);
      return { success: true, data: result };
    } catch (error) {
      console.error('Error in predictLiveCropYield action:', error);
      return { success: false, error: 'An unexpected error occurred while predicting the yield. Please try again.' };
    }
}
