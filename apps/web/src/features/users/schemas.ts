import { z } from "zod";

// Même politique que l'API (T-010 / T-011)
export const PASSWORD_MESSAGE =
  "8 caractères minimum, avec au moins une lettre et un chiffre";

const base = z.object({
  firstName: z.string().trim().min(1, "Le prénom est obligatoire"),
  lastName: z.string().trim().min(1, "Le nom est obligatoire"),
  email: z.string().trim().min(1, "L'email est obligatoire").email("Email invalide"),
  roleId: z.string().min(1, "Choisissez un rôle"),
  password: z.string().optional(),
});

export type UserFormValues = z.infer<typeof base>;

export function buildUserSchema(mode: "create" | "edit") {
  if (mode === "edit") return base;
  return base.extend({
    password: z
      .string()
      .min(8, PASSWORD_MESSAGE)
      .regex(/^(?=.*[A-Za-z])(?=.*\d)/, PASSWORD_MESSAGE),
  });
}
