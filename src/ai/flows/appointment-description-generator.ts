'use server';

/**
 * @fileOverview AI-powered appointment description generator for salon services.
 *
 * - generateAppointmentDescription - Generates an appealing appointment description.
 * - AppointmentDescriptionInput - Input type for the description generator.
 * - AppointmentDescriptionOutput - Output type containing the generated description.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AppointmentDescriptionInputSchema = z.object({
  serviceName: z.string().describe('The name of the salon service.'),
  staffMemberName: z.string().describe('The name of the staff member performing the service.'),
  salonName: z.string().describe('The name of the salon.'),
});
export type AppointmentDescriptionInput = z.infer<typeof AppointmentDescriptionInputSchema>;

const AppointmentDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated appointment description.'),
});
export type AppointmentDescriptionOutput = z.infer<typeof AppointmentDescriptionOutputSchema>;

export async function generateAppointmentDescription(
  input: AppointmentDescriptionInput
): Promise<AppointmentDescriptionOutput> {
  return appointmentDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'appointmentDescriptionPrompt',
  input: {schema: AppointmentDescriptionInputSchema},
  output: {schema: AppointmentDescriptionOutputSchema},
  prompt: `You are a creative marketing assistant for {{salonName}}, skilled at writing appealing descriptions for salon services.

  Generate a short and engaging description for an appointment slot featuring the following service and staff member:

  Service: {{serviceName}}
  Staff Member: {{staffMemberName}}

  Description:`,
});

const appointmentDescriptionFlow = ai.defineFlow(
  {
    name: 'appointmentDescriptionFlow',
    inputSchema: AppointmentDescriptionInputSchema,
    outputSchema: AppointmentDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
