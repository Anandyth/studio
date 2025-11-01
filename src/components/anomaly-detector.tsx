'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, Bot, CheckCircle, Leaf, Loader2, Upload } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { detectCropAnomalies } from '@/lib/actions';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { DetectCropAnomaliesOutput } from '@/ai/flows/detect-crop-anomalies';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const toDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function AnomalyDetector() {
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DetectCropAnomaliesOutput | null>(null);

  const sampleImages = [
    PlaceHolderImages.find((img) => img.id === 'diseased-leaf'),
    PlaceHolderImages.find((img) => img.id === 'pest-damage'),
    PlaceHolderImages.find((img) => img.id === 'healthy-wheat'),
  ].filter(Boolean);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setResult(null);
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUseSampleImage = async (imageUrl: string, imageName: string) => {
    try {
        setResult(null);
        setIsLoading(true);
        setPreviewUrl(imageUrl);
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], imageName, { type: blob.type });
        setSelectedImage(file);
        await handleDetectAnomalies(file);
    } catch (error) {
        console.error("Failed to load sample image", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to load the sample image. Please try again.',
        });
    } finally {
        // isLoading is set to false inside handleDetectAnomalies
    }
  };

  const handleDetectAnomalies = async (imageFile: File | null) => {
    if (!imageFile) {
      toast({
        variant: 'destructive',
        title: 'No Image',
        description: 'Please select an image to analyze.',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const dataUri = await toDataURL(imageFile);
      const response = await detectCropAnomalies({ photoDataUri: dataUri });

      if (response.success && response.data) {
        setResult(response.data);
      } else {
        throw new Error(response.error || 'Failed to detect anomalies.');
      }
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Upload Crop Image</CardTitle>
          <CardDescription>
            Upload an image of your crops, or use one of our samples, to detect anomalies like pests, diseases, or deficiencies.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="relative flex aspect-video w-full flex-col items-center justify-center rounded-lg border-2 border-dashed">
            {previewUrl ? (
              <Image src={previewUrl} alt="Selected crop" fill className="object-contain rounded-lg" />
            ) : (
              <div className="text-center text-muted-foreground">
                <Leaf className="mx-auto h-12 w-12" />
                <p className="mt-2">Image preview will appear here</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button asChild className="flex-1 cursor-pointer">
                <label>
                    <Upload className="mr-2" />
                    Upload Image
                    <input type="file" accept="image/*" className="sr-only" onChange={handleFileChange} disabled={isLoading} />
                </label>
            </Button>
            <Button
              onClick={() => handleDetectAnomalies(selectedImage)}
              disabled={isLoading || !selectedImage}
              className="flex-1"
            >
              {isLoading ? <Loader2 className="mr-2 animate-spin" /> : <Bot className="mr-2" />}
              {isLoading ? 'Analyzing...' : 'Detect Anomalies'}
            </Button>
          </div>

          <div>
            <p className="mb-2 text-center text-sm font-medium text-muted-foreground">Or try a sample image:</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {sampleImages.map((img, index) => img && (
                <button
                  key={index}
                  onClick={() => handleUseSampleImage(img.imageUrl, `${img.id}.jpg`)}
                  disabled={isLoading}
                  className="relative h-20 w-full overflow-hidden rounded-md transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Image src={img.imageUrl} alt={img.description} data-ai-hint={img.imageHint} fill className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Analysis Results</CardTitle>
          <CardDescription>AI-powered diagnosis of your crop's health.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="space-y-4">
                <div className="flex items-center space-x-4">
                    <div className="space-y-2 flex-1">
                        <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                        <div className="h-8 bg-muted rounded w-full animate-pulse"></div>
                    </div>
                </div>
                <div className="h-20 bg-muted rounded w-full animate-pulse"></div>
            </div>
          )}
          {!isLoading && result && (
            <div className="space-y-6">
                {result.anomalies.length === 0 ? (
                    <Alert variant="default" className="border-primary/50 text-primary">
                        <CheckCircle className="h-4 w-4 !text-primary" />
                        <AlertTitle>All Clear!</AlertTitle>
                        <AlertDescription>
                        Our analysis did not detect any significant anomalies. Your crops appear to be healthy.
                        </AlertDescription>
                    </Alert>
                ) : (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Detected Anomalies</h3>
                        {result.anomalies.map((anomaly, index) => (
                        <div key={index} className="space-y-2">
                            <div className="flex justify-between text-sm">
                            <span className="font-medium">{anomaly}</span>
                            <span className="text-muted-foreground">
                                {(result.confidenceScores[index] * 100).toFixed(0)}% confidence
                            </span>
                            </div>
                            <Progress value={result.confidenceScores[index] * 100} />
                        </div>
                        ))}
                    </div>
                )}
              
              <div className="space-y-2">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Bot /> AI Diagnosis
                </h3>
                <p className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg">{result.diagnosis}</p>
              </div>
            </div>
          )}
          {!isLoading && !result && (
            <div className="flex h-64 flex-col items-center justify-center text-center text-muted-foreground">
              <AlertTriangle className="h-10 w-10" />
              <p className="mt-4 font-medium">Results will be displayed here</p>
              <p className="text-sm">Upload an image and run analysis to see the results.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
