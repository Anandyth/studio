import { LiveYieldPredictor } from "@/components/live-yield-predictor";

export default function LiveYieldPredictionPage() {
    return (
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live Yield Prediction</h1>
          <p className="text-muted-foreground">
            Use your device's camera for a real-time crop yield forecast.
          </p>
        </div>
        <LiveYieldPredictor />
      </div>
    );
}
