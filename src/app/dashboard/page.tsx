'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { generateAndStoreInsights } from '@/app/actions';
import { UploadCloud, Loader2 } from 'lucide-react';
import { Analysis } from '@/lib/types';

export default function DashboardPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === 'text/csv' || selectedFile.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || selectedFile.type === 'application/vnd.ms-excel') {
        setFile(selectedFile);
      } else {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload a CSV or Excel file.',
          variant: 'destructive',
        });
        setFile(null);
        e.target.value = '';
      }
    }
  };
  
  const fileToDataURI = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({
        title: 'No file selected',
        description: 'Please select a file to upload.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    toast({
      title: 'Upload started',
      description: 'Your file is being analyzed. This may take a moment.',
    });
    
    try {
      const fileDataUri = await fileToDataURI(file);
      
      const formData = new FormData();
      formData.append('fileDataUri', fileDataUri);
      formData.append('fileName', file.name);
      formData.append('fileType', file.type);
      
      const analysisResult = await generateAndStoreInsights(formData);

      if (analysisResult) {
         // Store result in local storage to be read by the analysis page
        localStorage.setItem('analysisResult', JSON.stringify(analysisResult));
        toast({
          title: 'Analysis Complete',
          description: 'Your insights are ready.',
        });
        router.push(`/analysis/new`);
      } else {
        throw new Error('Failed to get analysis ID.');
      }
    } catch (error: any) {
      toast({
        title: 'Analysis Failed',
        description: error.message || 'An unknown error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Unlock Your Data's Potential</h1>
        <p className="text-muted-foreground mt-2">Upload your CSV or Excel file to get instant, AI-powered insights.</p>
      </div>
      <Card className="max-w-2xl mx-auto w-full">
        <CardHeader>
          <CardTitle>Upload Your Data File</CardTitle>
          <CardDescription>Supported formats: .csv, .xlsx</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="file-upload">Data File</Label>
              <Input id="file-upload" type="file" onChange={handleFileChange} accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" />
            </div>
            <Button type="submit" className="w-full" disabled={isUploading || !file}>
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <UploadCloud className="mr-2 h-4 w-4" />
                  Upload & Analyze
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
