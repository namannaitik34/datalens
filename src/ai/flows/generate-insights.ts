'use server';

/**
 * @fileOverview The insights generation AI agent.
 *
 * - generateInsights - A function that handles the insights generation process.
 * - GenerateInsightsInput - The input type for the generateInsights function.
 * - GenerateInsightsOutput - The return type for the generateInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInsightsInputSchema = z.object({
  data: z.string().describe('The stringified data from a file.'),
});
export type GenerateInsightsInput = z.infer<typeof GenerateInsightsInputSchema>;

const GenerateInsightsOutputSchema = z.object({
  summary: z.string().describe('A summary of the key insights from the data.'),
  stats: z.string().describe('Key statistics from the data.'),
  trends: z.string().describe('Identified trends in the data.'),
  anomalies: z.string().describe('Detected anomalies in the data.'),
  kpis: z.string().describe('Calculated Key Performance Indicators (KPIs).'),
});
export type GenerateInsightsOutput = z.infer<typeof GenerateInsightsOutputSchema>;

export async function generateInsights(input: GenerateInsightsInput): Promise<GenerateInsightsOutput> {
  return generateInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInsightsPrompt',
  input: {schema: GenerateInsightsInputSchema},
  output: {schema: GenerateInsightsOutputSchema},
  prompt: `You are a data analyst expert. Analyze the following data and identify key insights, statistics, trends, anomalies, and KPIs.

  Here is the data:
  {{{data}}}
  
  Present the insights in an easily understandable format.
  `,
});

const generateInsightsFlow = ai.defineFlow(
  {
    name: 'generateInsightsFlow',
    inputSchema: GenerateInsightsInputSchema,
    outputSchema: GenerateInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
