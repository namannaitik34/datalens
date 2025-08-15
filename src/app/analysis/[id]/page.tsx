
'use client';

import { useEffect, useState } from 'react';
import { Analysis } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { format, parseISO } from 'date-fns';
import { AlertCircle, FileText, BarChart2, TrendingUp, Target } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

export default function AnalysisPage({ params }: { params: { id: string } }) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ensure this code runs only on the client
    if (typeof window === 'undefined') {
      return;
    }
    
    const { id } = params;

    if (id === 'new') {
      const storedResult = localStorage.getItem('analysisResult');
      if (storedResult) {
        const result = JSON.parse(storedResult);
        const newId = `analysis_${Date.now()}`;
        const analysisWithId: Analysis = { id: newId, ...result };
        
        // Save to history in local storage
        const history = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
        history.unshift(analysisWithId);
        localStorage.setItem('analysisHistory', JSON.stringify(history.slice(0, 10))); // Keep last 10
        
        setAnalysis(analysisWithId);
        // Clean up the temporary storage
        localStorage.removeItem('analysisResult'); 
      }
    } else {
       // Load from history in local storage
       const history = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
       const found = history.find((item: Analysis) => item.id === id);
       if (found) {
         setAnalysis(found);
       }
    }
    setLoading(false);
  }, [params]);
  

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-6 w-24" /></CardHeader>
              <CardContent><Skeleton className="h-20 w-full" /></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!analysis) {
    return <div>Analysis not found. It may have expired or was not saved correctly.</div>;
  }

  const insightCards = [
    { title: 'Summary', content: analysis.summary, icon: FileText },
    { title: 'Key Statistics', content: analysis.stats, icon: BarChart2 },
    { title: 'Trends', content: analysis.trends, icon: TrendingUp },
    { title: 'Anomalies', content: analysis.anomalies, icon: AlertCircle },
    { title: 'KPIs', content: analysis.kpis, icon: Target },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{analysis.fileName}</h1>
        <p className="text-muted-foreground">
          Analyzed on {format(parseISO(analysis.createdAt as string), 'PPP p')}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {insightCards.map(item => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
              <item.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{item.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Visualization</CardTitle>
           <p className="text-sm text-muted-foreground">Example chart visualization. Interactive charts can be built from your data.</p>
        </CardHeader>
        <CardContent className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
               <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
              <Bar dataKey="desktop" fill="hsl(var(--primary))" />
              <Bar dataKey="mobile" fill="hsl(var(--secondary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
