'use server';

/**
 * @fileOverview AI-powered tool that generates engaging report titles,
 * suggests optimal display layouts, and highlights significant trends
 * to help focus the Admin's attention.
 * 
 * - generateReportTitle - A function that generates report titles based on data.
 * - GenerateReportTitleInput - The input type for the generateReportTitle function.
 * - GenerateReportTitleOutput - The return type for the generateReportTitle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReportTitleInputSchema = z.object({
  sectionName: z.string().describe('The name of the dashboard section.'),
  dataSummary: z.string().describe('A summary of the data in the section.'),
});
export type GenerateReportTitleInput = z.infer<typeof GenerateReportTitleInputSchema>;

const GenerateReportTitleOutputSchema = z.object({
  title: z.string().describe('An engaging title for the report section.'),
  layoutSuggestion: z.string().describe('A suggestion for the optimal display layout.'),
  trendHighlight: z.string().describe('A highlight of significant trends in the data.'),
});
export type GenerateReportTitleOutput = z.infer<typeof GenerateReportTitleOutputSchema>;

export async function generateReportTitle(input: GenerateReportTitleInput): Promise<GenerateReportTitleOutput> {
  return generateReportTitleFlow(input);
}

const reportTitlePrompt = ai.definePrompt({
  name: 'reportTitlePrompt',
  input: {schema: GenerateReportTitleInputSchema},
  output: {schema: GenerateReportTitleOutputSchema},
  prompt: `You are an AI assistant helping generate engaging report titles, suggest optimal display layouts, and highlight significant trends for an admin dashboard.

  Based on the section name and data summary provided, generate an appropriate title, suggest a layout, and highlight a key trend.

  Section Name: {{{sectionName}}}
  Data Summary: {{{dataSummary}}}

  Ensure the title is concise and engaging.
  The layout suggestion should consider the data type and aim for clarity.
  The trend highlight should focus on the most important insight.
  Make the tone professional, but engaging and insightful, to focus the Admin's attention.
  `,
});

const generateReportTitleFlow = ai.defineFlow(
  {
    name: 'generateReportTitleFlow',
    inputSchema: GenerateReportTitleInputSchema,
    outputSchema: GenerateReportTitleOutputSchema,
  },
  async input => {
    const {output} = await reportTitlePrompt(input);
    return output!;
  }
);
