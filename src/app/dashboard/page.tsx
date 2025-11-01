import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { AlertTriangle, Camera, Sprout, TrendingUp } from 'lucide-react';
import { HistoricalYieldChart } from '@/components/historical-yield-chart';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const liveFeedImage = PlaceHolderImages.find((img) => img.id === 'live-feed-1');

  const alerts = [
    {
      id: 1,
      field: 'North Field 7',
      issue: 'Potential Nitrogen Deficiency',
      severity: 'Medium',
    },
    {
      id: 2,
      field: 'West Field 3',
      issue: 'Pest activity detected (Aphids)',
      severity: 'High',
    },
    {
      id: 3,
      field: 'South Field 12',
      issue: 'Irrigation levels low',
      severity: 'Low',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s a complete overview of your operations.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Predicted Yield
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12,450 Tons</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Alerts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              1 high-severity alert
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Overall Health
            </CardTitle>
            <Sprout className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Good</div>
            <p className="text-xs text-muted-foreground">
              92% of fields are healthy
            </p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Live Feeds
            </CardTitle>
            <Camera className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">16</div>
            <p className="text-xs text-muted-foreground">
              All cameras are online
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-6">
           <HistoricalYieldChart />
        </div>
        <div className="grid gap-6">
            <Card>
            <CardHeader>
                <CardTitle>Live Monitoring</CardTitle>
                <CardDescription>East Field 4 - Wheat</CardDescription>
            </CardHeader>
            <CardContent>
                {liveFeedImage && (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md">
                    <Image
                    src={liveFeedImage.imageUrl}
                    alt={liveFeedImage.description}
                    data-ai-hint={liveFeedImage.imageHint}
                    fill
                    className="object-cover"
                    />
                     <div className="absolute bottom-2 right-2">
                        <Button size="sm">
                            <Camera className="mr-2 h-4 w-4"/>
                            Capture
                        </Button>
                    </div>
                </div>
                )}
            </CardContent>
            </Card>

            <Card>
            <CardHeader>
                <CardTitle>Recent Alerts</CardTitle>
                <CardDescription>Immediate attention may be required.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {alerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-4">
                    <div className="mt-1">
                    <AlertTriangle className={`h-5 w-5 ${alert.severity === 'High' ? 'text-destructive' : alert.severity === 'Medium' ? 'text-yellow-500' : 'text-primary'}`} />
                    </div>
                    <div className="flex-1">
                    <p className="font-semibold">{alert.issue}</p>
                    <p className="text-sm text-muted-foreground">{alert.field}</p>
                    </div>
                    <Badge variant={alert.severity === 'High' ? 'destructive' : alert.severity === 'Medium' ? 'secondary' : 'outline'} className="whitespace-nowrap">
                    {alert.severity}
                    </Badge>
                </div>
                ))}
            </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
