'use server';

/**
 * @fileOverview A personalized sleep recommendation AI agent.
 *
 * - getPersonalizedSleepRecommendations - A function that handles the personalized sleep recommendation process.
 * - PersonalizedSleepRecommendationsInput - The input type for the getPersonalizedSleepRecommendations function.
 * - PersonalizedSleepRecommendationsOutput - The return type for the getPersonalizedSleepRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedSleepRecommendationsInputSchema = z.object({
  quizResponses: z
    .string()
    .describe("The user's responses to the sleep quiz."),
});
export type PersonalizedSleepRecommendationsInput = z.infer<typeof PersonalizedSleepRecommendationsInputSchema>;

const PersonalizedSleepRecommendationsOutputSchema = z.object({
  recommendations: z.string().describe('Personalized sleep recommendations based on the quiz responses.'),
  scientificStudy: z.string().describe('A relevant scientific study about sleep deprivation.'),
});
export type PersonalizedSleepRecommendationsOutput = z.infer<typeof PersonalizedSleepRecommendationsOutputSchema>;

export async function getPersonalizedSleepRecommendations(input: PersonalizedSleepRecommendationsInput): Promise<PersonalizedSleepRecommendationsOutput> {
  return personalizedSleepRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedSleepRecommendationsPrompt',
  input: {schema: PersonalizedSleepRecommendationsInputSchema},
  output: {schema: PersonalizedSleepRecommendationsOutputSchema},
  prompt: `Based on the following quiz responses: {{{quizResponses}}}, provide personalized sleep recommendations and include a relevant scientific study about sleep deprivation to motivate behavioral change.
`,
});

const personalizedSleepRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedSleepRecommendationsFlow',
    inputSchema: PersonalizedSleepRecommendationsInputSchema,
    outputSchema: PersonalizedSleepRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
