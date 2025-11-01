import { YieldPredictor } from "@/components/yield-predictor";

export default function YieldPredictionPage() {
    return (
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Yield Prediction</h1>
          <p className="text-muted-foreground">
            Leverage historical and real-time data to forecast crop yield and optimize resource allocation.
          </p>
        </div>
        <YieldPredictor />
      </div>
    );
}
