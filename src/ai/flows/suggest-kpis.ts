'use server';

/**
 * @fileOverview Suggests relevant KPIs based on the type of data uploaded.
 *
 * - suggestKPIs - A function that suggests KPIs based on the data description.
 * - SuggestKPIsInput - The input type for the suggestKPIs function.
 * - SuggestKPIsOutput - The return type for the suggestKPIs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestKPIsInputSchema = z.object({
  dataDescription: z
    .string()
    .describe('A description of the data that has been uploaded.'),
});
export type SuggestKPIsInput = z.infer<typeof SuggestKPIsInputSchema>;

const SuggestKPIsOutputSchema = z.object({
  suggestedKPIs:
    z
      .array(z.string())
      .describe('An array of suggested KPIs based on the data description.'),
});
export type SuggestKPIsOutput = z.infer<typeof SuggestKPIsOutputSchema>;

export async function suggestKPIs(input: SuggestKPIsInput): Promise<SuggestKPIsOutput> {
  return suggestKPIsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestKPIsPrompt',
  input: {schema: SuggestKPIsInputSchema},
  output: {schema: SuggestKPIsOutputSchema},
  prompt: `You are an expert data analyst. Based on the description of the data provided, suggest relevant KPIs that can be calculated.

Data Description: {{{dataDescription}}}

Suggested KPIs:`,
});

const suggestKPIsFlow = ai.defineFlow(
  {
    name: 'suggestKPIsFlow',
    inputSchema: SuggestKPIsInputSchema,
    outputSchema: SuggestKPIsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
