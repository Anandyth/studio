'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Image from 'next/image';
import { Loader2, Bot, Check, BarChart2, Info, Camera, VideoOff } from 'lucide-react';
import { predictLiveCropYield } from '@/lib/actions';
import type { PredictLiveCropYieldOutput } from '@/ai/flows/predict-live-crop-yield';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  cropType: z.string().min(2, { message: 'Crop type must be at least 2 characters.' }),
  location: z.string().min(2, { message: 'Location must be at least 2 characters.' }),
});

export function LiveYieldPredictor() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictLiveCropYieldOutput | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: 'Corn',
      location: 'Central Valley, CA',
    },
  });

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUri = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUri);
      }
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!capturedImage) {
        toast({ variant: 'destructive', title: 'No Image', description: 'Please capture an image first.' });
        return;
    }
    
    setIsLoading(true);
    setResult(null);

    try {
        const response = await predictLiveCropYield({
            ...values,
            liveImageDataUri: capturedImage,
        });

        if (response.success && response.data) {
            setResult(response.data);
        } else {
            throw new Error(response.error);
        }

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Prediction Failed', description: errorMessage });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Live Capture & Predict</CardTitle>
          <CardDescription>
            Use your camera to capture a live photo of your crops for an instant yield prediction.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                    <div className="relative w-full aspect-video bg-muted rounded-md flex items-center justify-center overflow-hidden">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        {hasCameraPermission === false && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-destructive">
                                <VideoOff className="h-12 w-12" />
                                <p className="mt-2 font-semibold">Camera not available</p>
                            </div>
                        )}
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                    {hasCameraPermission === undefined && <div className="text-center text-muted-foreground">Requesting camera permission...</div>}
                    {hasCameraPermission === false && (
                        <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please allow camera access in your browser to use this feature.
                            </AlertDescription>
                        </Alert>
                    )}
                    <Button type="button" onClick={handleCapture} disabled={!hasCameraPermission || isLoading} className="w-full">
                        <Camera className="mr-2" />
                        Capture Photo
                    </Button>
                </div>

                {capturedImage && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Captured Image</h3>
                        <div className="relative w-full aspect-video bg-muted rounded-md overflow-hidden">
                            <Image src={capturedImage} alt="Captured crop" layout="fill" objectFit="contain" />
                        </div>
                    </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form.control} name="cropType" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Crop Type</FormLabel>
                            <FormControl><Input placeholder="e.g., Wheat, Soybeans" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="location" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl><Input placeholder="e.g., Iowa, USA" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
              
              <Button type="submit" className="w-full" disabled={isLoading || !capturedImage}>
                {isLoading ? <Loader2 className="mr-2 animate-spin" /> : <Bot className="mr-2" />}
                {isLoading ? 'Predicting...' : 'Predict Yield'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prediction Results</CardTitle>
          <CardDescription>AI-powered yield forecast from live photo.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && 
            <div className="space-y-6">
                <div className="h-24 bg-muted rounded-lg animate-pulse"></div>
                <div className="h-8 bg-muted rounded w-1/2 animate-pulse"></div>
                <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
                </div>
            </div>
          }
           {!isLoading && result && (
                <div className="space-y-6">
                    <Card className="text-center bg-primary/10">
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-primary">Predicted Yield</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-4xl font-bold text-primary">{result.predictedYield.toFixed(2)}</p>
                            <p className="text-sm text-primary/80">tons per hectare</p>
                        </CardContent>
                    </Card>

                    <div className="flex items-center justify-between text-sm">
                        <span className="font-medium flex items-center gap-2"><Info className="h-4 w-4" />Confidence Level</span>
                        <span className="font-bold text-primary">{(result.confidence * 100).toFixed(0)}%</span>
                    </div>

                    <Separator />
                    
                    <div>
                        <h3 className="font-semibold mb-2">Key Factors</h3>
                        <ul className="space-y-2">
                            {result.factors.map((factor, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <Check className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                                    <span>{factor}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
            {!isLoading && !result && (
                <div className="flex h-64 flex-col items-center justify-center text-center text-muted-foreground">
                <BarChart2 className="h-10 w-10" />
                <p className="mt-4 font-medium">Prediction will be displayed here</p>
                <p className="text-sm">Capture a photo and run the prediction.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
