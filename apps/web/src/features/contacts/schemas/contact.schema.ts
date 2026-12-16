import { z } from 'zod';

export const contactFormSchema = z.object({
  firstName: z.string().trim().min(1, 'Le prénom est requis').max(100),
  lastName: z.string().trim().min(1, 'Le nom est requis').max(100),
  jobTitle: z.string().trim().max(120).optional().or(z.literal('')),
  email: z.string().trim().email('Adresse email invalide').max(150),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+0-9\s().-]*$/, 'Format de téléphone invalide')
    .optional()
    .or(z.literal('')),
  isPrimary: z.boolean().default(false),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export interface ClientContactItem {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  jobTitle: string | null;
  email: string;
  phone: string | null;
  isPrimary: boolean;
}
