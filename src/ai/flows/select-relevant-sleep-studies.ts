'use server';
/**
 * @fileOverview An AI agent that selects relevant sleep studies based on quiz results.
 *
 * - selectRelevantSleepStudies - A function that selects relevant sleep studies.
 * - SelectRelevantSleepStudiesInput - The input type for the selectRelevantSleepStudies function.
 * - SelectRelevantSleepStudiesOutput - The return type for the selectRelevantSleepStudies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelectRelevantSleepStudiesInputSchema = z.object({
  quizResults: z.string().describe('The results from the sleep quiz.'),
});
export type SelectRelevantSleepStudiesInput = z.infer<typeof SelectRelevantSleepStudiesInputSchema>;

const SelectRelevantSleepStudiesOutputSchema = z.object({
  studies: z.array(z.string()).describe('An array of relevant sleep studies.'),
});
export type SelectRelevantSleepStudiesOutput = z.infer<typeof SelectRelevantSleepStudiesOutputSchema>;

export async function selectRelevantSleepStudies(input: SelectRelevantSleepStudiesInput): Promise<SelectRelevantSleepStudiesOutput> {
  return selectRelevantSleepStudiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'selectRelevantSleepStudiesPrompt',
  input: {schema: SelectRelevantSleepStudiesInputSchema},
  output: {schema: SelectRelevantSleepStudiesOutputSchema},
  prompt: `Based on the following sleep quiz results: {{{quizResults}}}, select the top 3 most relevant scientific studies about the negative effects of sleep deprivation to motivate the user to address their sleep issues. Return the studies in an array.
`,
});

const selectRelevantSleepStudiesFlow = ai.defineFlow(
  {
    name: 'selectRelevantSleepStudiesFlow',
    inputSchema: SelectRelevantSleepStudiesInputSchema,
    outputSchema: SelectRelevantSleepStudiesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
