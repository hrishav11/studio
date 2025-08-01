'use server';

/**
 * @fileOverview Smart expense splitting AI agent.
 *
 * - smartSplit - A function that handles the smart expense splitting process.
 * - SmartSplitInput - The input type for the smartSplit function.
 * - SmartSplitOutput - The return type for the smartSplit function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartSplitInputSchema = z.object({
  receiptDataUri: z
    .string()
    .describe(
      'A receipt image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected format
    ),
  participants: z
    .array(z.string())
    .describe('List of participants involved in the expense.'),
});
export type SmartSplitInput = z.infer<typeof SmartSplitInputSchema>;

const SmartSplitOutputSchema = z.object({
  suggestedSplits: z
    .array(
      z.object({
        item: z.string().describe('The item identified on the receipt.'),
        suggestedSplit: z.record(z.string(), z.number()).describe(
          'A map of participant names to the amount they should pay for the item.'
        ),
        reasoning: z.string().describe('Explanation for the suggested split.'),
      })
    )
    .describe('Suggested splits for each identified item.'),
});
export type SmartSplitOutput = z.infer<typeof SmartSplitOutputSchema>;

export async function smartSplit(input: SmartSplitInput): Promise<SmartSplitOutput> {
  return smartSplitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartSplitPrompt',
  input: {schema: SmartSplitInputSchema},
  output: {schema: SmartSplitOutputSchema},
  prompt: `You are an expert expense splitter. Analyze the receipt and suggest how to split the expenses among the participants.

Receipt: {{media url=receiptDataUri}}
Participants: {{participants}}

Consider typical conventions for splitting expenses.  For example:
* If an item is clearly only for one person, that person should pay for it.
* Items shared equally should be split evenly among all participants.

Output the suggested splits in JSON format.
`,
});

const smartSplitFlow = ai.defineFlow(
  {
    name: 'smartSplitFlow',
    inputSchema: SmartSplitInputSchema,
    outputSchema: SmartSplitOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
