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
  recommendations: z.string().describe('Recomendações de sono personalizadas e práticas com base nas respostas do questionário.'),
  scientificStudy: z.string().describe('Um resumo apelativo de um estudo científico sobre os malefícios da privação de sono, focado em como isso afeta negativamente os jovens (desempenho acadêmico, saúde mental, vida social).'),
});
export type PersonalizedSleepRecommendationsOutput = z.infer<typeof PersonalizedSleepRecommendationsOutputSchema>;

export async function getPersonalizedSleepRecommendations(input: PersonalizedSleepRecommendationsInput): Promise<PersonalizedSleepRecommendationsOutput> {
  return personalizedSleepRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedSleepRecommendationsPrompt',
  input: {schema: PersonalizedSleepRecommendationsInputSchema},
  output: {schema: PersonalizedSleepRecommendationsOutputSchema},
  prompt: `Você é um especialista em sono e coach de bem-estar. Sua missão é ajudar um jovem a entender os perigos da privação de sono e motivá-lo a mudar.

Com base nas seguintes respostas do quiz:
{{{quizResponses}}}

1.  **Crie Recomendações Personalizadas:** Forneça conselhos práticos e diretos. Fale a língua do jovem, sem ser condescendente.
2.  **Apresente um Estudo Científico Relevante:** Encontre e resuma um estudo científico que mostre de forma clara e impactante os malefícios da privação de sono para jovens. Foque em consequências que importam para eles: queda no desempenho escolar, dificuldade de concentração, impacto na saúde mental (ansiedade, irritabilidade) e problemas na vida social. Use uma linguagem que gere um senso de urgência e apelo emocional, mas que seja baseada em fatos.

Seja empático, mas firme. O objetivo é fazer com que a pessoa entenda a gravidade do problema e se sinta motivada a agir AGORA.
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
