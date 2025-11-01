import { AnomalyDetector } from '@/components/anomaly-detector';

export default function AnomalyDetectionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Anomaly Detection</h1>
        <p className="text-muted-foreground">
          Identify pests, diseases, and nutrient deficiencies using AI-powered image analysis.
        </p>
      </div>
      <AnomalyDetector />
    </div>
  );
}
