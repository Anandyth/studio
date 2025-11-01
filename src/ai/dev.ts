import { config } from 'dotenv';
config();

import '@/ai/flows/detect-crop-anomalies.ts';
import '@/ai/flows/predict-crop-yield.ts';
import '@/ai/flows/predict-live-crop-yield.ts';
