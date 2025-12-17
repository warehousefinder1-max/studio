'use server';

/**
 * @fileOverview Generates a suggested outreach message based on the deal diagnosis.
 *
 * - generateOutreach - A function that generates the outreach message.
 * - GenerateOutreachInput - The input type for the generateOutreach function.
 * - GenerateOutreachOutput - The return type for the generateOutreach function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateOutreachInputSchema = z.object({
  propertyClient: z.string().describe('The name of the property client.'),
  brokerName: z.string().describe('The name of the broker.'),
  diagnosis: z.string().describe('The diagnosis of the deal.'),
  prescription: z.string().describe('The recommended action for the deal.'),
});
export type GenerateOutreachInput = z.infer<typeof GenerateOutreachInputSchema>;

const GenerateOutreachOutputSchema = z.object({
  subject: z.string().describe('The subject of the outreach message.'),
  body: z.string().describe('The body of the outreach message.'),
});
export type GenerateOutreachOutput = z.infer<typeof GenerateOutreachOutputSchema>;

export async function generateOutreach(input: GenerateOutreachInput): Promise<GenerateOutreachOutput> {
  return generateOutreachFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateOutreachPrompt',
  input: {schema: GenerateOutreachInputSchema},
  output: {schema: GenerateOutreachOutputSchema},
  prompt: `You are an AI assistant designed to generate outreach messages for commercial real estate deals.

  Based on the following deal information, create a subject and body for a "break-up email" to the client or broker.

  Property Client: {{{propertyClient}}}
  Broker Name: {{{brokerName}}}
  Diagnosis: {{{diagnosis}}}
  Prescription: {{{prescription}}}

  The email should be concise, professional, and encourage further engagement. The tone should be firm but polite.

  Subject: // provide subject here
  Body: // provide body here
  `,
});

const generateOutreachFlow = ai.defineFlow(
  {
    name: 'generateOutreachFlow',
    inputSchema: GenerateOutreachInputSchema,
    outputSchema: GenerateOutreachOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
