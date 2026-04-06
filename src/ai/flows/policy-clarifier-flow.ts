'use server';
/**
 * @fileOverview An AI assistant to clarify product details and promotional policies.
 *
 * - clarifyPolicy - A function that handles the policy clarification process.
 * - PolicyClarifierInput - The input type for the clarifyPolicy function.
 * - PolicyClarifierOutput - The return type for the clarifyPolicy function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  description: z.string(),
  details: z.array(z.string()).optional(),
});

const PolicySchema = z.object({
  title: z.string(),
  discount: z.string(),
  conditions: z.array(z.string()),
  example: z.string().optional(),
});

const PolicyClarifierInputSchema = z.object({
  question: z.string().describe('The user\'s question about products or policies.'),
  products: z.array(ProductSchema).describe('Available product details.').optional(),
  policies: z.array(PolicySchema).describe('Available promotional policies.').optional(),
});
export type PolicyClarifierInput = z.infer<typeof PolicyClarifierInputSchema>;

const PolicyClarifierOutputSchema = z.object({
  answer: z.string().describe('The AI\'s answer to the user\'s question.'),
});
export type PolicyClarifierOutput = z.infer<typeof PolicyClarifierOutputSchema>;

export async function clarifyPolicy(input: PolicyClarifierInput): Promise<PolicyClarifierOutput> {
  return policyClarifierFlow(input);
}

const prompt = ai.definePrompt({
  name: 'policyClarifierPrompt',
  input: { schema: PolicyClarifierInputSchema },
  output: { schema: PolicyClarifierOutputSchema },
  prompt: `You are an intelligent assistant for GMA Vietnam, designed to clarify product details and promotional policies. Your goal is to provide concise, accurate, and helpful answers based on the information provided.

Here are the available products:
{{#if products}}
  {{json products}}
{{else}}
  No product information available.
{{/if}}

Here are the current promotional policies:
{{#if policies}}
  {{json policies}}
{{else}}
  No policy information available.
{{/if}}

User's Question: {{{question}}}

Based on the provided products and policies, please answer the user's question. If you cannot find the answer in the provided context, politely state that you don't have enough information and suggest contacting Ban giáo vụ for further assistance.`,
});

const policyClarifierFlow = ai.defineFlow(
  {
    name: 'policyClarifierFlow',
    inputSchema: PolicyClarifierInputSchema,
    outputSchema: PolicyClarifierOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
