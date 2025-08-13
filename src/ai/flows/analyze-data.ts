'use server';

/**
 * @fileOverview Analyzes data from an uploaded file using AI to provide quick insights.
 *
 * - analyzeData - A function that analyzes the data from an uploaded file.
 * - AnalyzeDataInput - The input type for the analyzeData function.
 * - AnalyzeDataOutput - The return type for the analyzeData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeDataInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      'The data file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected the escaping
    ),
  fileType: z.enum(['csv', 'excel']).describe('The type of the uploaded file.'),
});
export type AnalyzeDataInput = z.infer<typeof AnalyzeDataInputSchema>;

const AnalyzeDataOutputSchema = z.object({
  analysisResult: z.string().describe('The result of the AI analysis on the data.'),
});
export type AnalyzeDataOutput = z.infer<typeof AnalyzeDataOutputSchema>;

export async function analyzeData(input: AnalyzeDataInput): Promise<AnalyzeDataOutput> {
  return analyzeDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeDataPrompt',
  input: {schema: AnalyzeDataInputSchema},
  output: {schema: AnalyzeDataOutputSchema},
  prompt: `You are an AI data analysis expert. Analyze the data from the uploaded file and provide a comprehensive analysis.

  Here is the data from the file:
  {{fileType}}: {{media url=fileDataUri}}

  Analysis Result:`, // The instruction should be clear.
});

const analyzeDataFlow = ai.defineFlow(
  {
    name: 'analyzeDataFlow',
    inputSchema: AnalyzeDataInputSchema,
    outputSchema: AnalyzeDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
