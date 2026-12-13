import { z } from "zod";

export const profileDetailsSchema = z.object({
  firstName: z.string().trim().min(1, "Le prénom est obligatoire."),
  lastName: z.string().trim().min(1, "Le nom est obligatoire."),
});

export const changeProfilePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Saisissez votre mot de passe actuel."),
    newPassword: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .regex(/[A-Z]/, "Ajoutez au moins une majuscule.")
      .regex(/[0-9]/, "Ajoutez au moins un chiffre."),
    confirmPassword: z.string().min(1, "Confirmez votre nouveau mot de passe."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Les deux mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export type ProfileDetailsValues = z.infer<typeof profileDetailsSchema>;
export type ChangeProfilePasswordValues = z.infer<typeof changeProfilePasswordSchema>;
