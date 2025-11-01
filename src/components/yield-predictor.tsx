'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Image from 'next/image';
import { Bar, BarChart, ResponsiveContainer } from 'recharts';
import { CalendarIcon, Loader2, Upload, Bot, Check, BarChart2, Info } from 'lucide-react';

import { predictCropYield } from '@/lib/actions';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { PredictCropYieldOutput } from '@/ai/flows/predict-crop-yield';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ChartContainer } from '@/components/ui/chart';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  cropType: z.string().min(2, { message: 'Crop type must be at least 2 characters.' }),
  location: z.string().min(2, { message: 'Location must be at least 2 characters.' }),
  plantingDate: z.date({ required_error: 'A planting date is required.' }),
});

const toDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

type ImageState = {
    file: File | null;
    previewUrl: string | null;
};

export function YieldPredictor() {
  const { toast } = useToast();
  const [histImage, setHistImage] = useState<ImageState>({file: null, previewUrl: null});
  const [realtimeImage, setRealtimeImage] = useState<ImageState>({file: null, previewUrl: null});
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictCropYieldOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: 'Corn',
      location: 'Central Valley, CA',
    },
  });

  const loadSampleData = async () => {
    try {
        const histSample = PlaceHolderImages.find(img => img.id === 'corn-field-historical');
        const rtSample = PlaceHolderImages.find(img => img.id === 'corn-field-realtime');

        if (!histSample || !rtSample) throw new Error("Sample images not found");
        
        const [histResponse, rtResponse] = await Promise.all([
            fetch(histSample.imageUrl),
            fetch(rtSample.imageUrl),
        ]);
        const [histBlob, rtBlob] = await Promise.all([
            histResponse.blob(),
            rtResponse.blob()
        ]);

        const histFile = new File([histBlob], 'historical.jpg', { type: histBlob.type });
        const rtFile = new File([rtBlob], 'realtime.jpg', { type: rtBlob.type });

        setHistImage({ file: histFile, previewUrl: URL.createObjectURL(histFile) });
        setRealtimeImage({ file: rtFile, previewUrl: URL.createObjectURL(rtFile) });

        form.setValue('cropType', 'Corn');
        form.setValue('location', 'Central Valley, CA');
        form.setValue('plantingDate', new Date(new Date().getFullYear(), 3, 15)); // April 15th
    } catch(e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to load sample data.' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'historical' | 'realtime') => {
    const file = e.target.files?.[0];
    if(file) {
        const setter = type === 'historical' ? setHistImage : setRealtimeImage;
        setter({ file, previewUrl: URL.createObjectURL(file) });
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!histImage.file || !realtimeImage.file) {
        toast({ variant: 'destructive', title: 'Missing Images', description: 'Please provide both historical and real-time images.' });
        return;
    }
    
    setIsLoading(true);
    setResult(null);

    try {
        const [historicalImageDataUri, realtimeImageDataUri] = await Promise.all([
            toDataURL(histImage.file),
            toDataURL(realtimeImage.file)
        ]);
        
        const response = await predictCropYield({
            ...values,
            plantingDate: values.plantingDate.toISOString(),
            historicalImageDataUri,
            realtimeImageDataUri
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

  const ImageUpload = ({ label, state, onChange, disabled } : {label: string, state: ImageState, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, disabled: boolean}) => (
    <div className="space-y-2">
        <FormLabel>{label}</FormLabel>
        <div className="relative flex aspect-video w-full flex-col items-center justify-center rounded-lg border-2 border-dashed">
            {state.previewUrl ? (
                <Image src={state.previewUrl} alt={`${label} preview`} fill className="object-contain rounded-lg" />
            ) : (
                <div className="text-center text-muted-foreground p-4">
                    <Upload className="mx-auto h-8 w-8" />
                    <p className="mt-2 text-sm">Click to upload image</p>
                </div>
            )}
        </div>
        <Button asChild variant="outline" className="w-full cursor-pointer" disabled={disabled}>
            <label>
                <Upload className="mr-2 h-4 w-4" />
                Select File
                <input type="file" accept="image/*" className="sr-only" onChange={onChange} disabled={disabled} />
            </label>
        </Button>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Yield Prediction Model</CardTitle>
          <CardDescription>
            Input crop data and images to forecast production yield. You can also{' '}
            <Button variant="link" size="sm" className="p-0 h-auto" onClick={loadSampleData} disabled={isLoading}>
                load sample data
            </Button>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                 <FormField control={form.control} name="plantingDate" render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Planting Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                                <FormControl>
                                    <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                )} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ImageUpload label="Historical Image" state={histImage} onChange={(e) => handleFileChange(e, 'historical')} disabled={isLoading} />
                    <ImageUpload label="Real-time Image" state={realtimeImage} onChange={(e) => handleFileChange(e, 'realtime')} disabled={isLoading} />
                </div>
              
              <Button type="submit" className="w-full" disabled={isLoading}>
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
          <CardDescription>AI-powered yield forecast.</CardDescription>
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
                <p className="text-sm">Fill out the form and run the prediction.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
