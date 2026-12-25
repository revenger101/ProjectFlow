import { z } from "zod";
import { MAX_WEEKLY_HOURS } from "./types";

// Mêmes règles que l'API (UpdateMemberProfileDto) : niveau de 1 à 4, heures positives.
export const memberProfileSchema = z.object({
  pole: z.string().trim().max(100, "100 caractères maximum"),
  weeklyHours: z
    .number({ error: "Indiquez un nombre d'heures" })
    .int("Indiquez un nombre entier")
    .min(0, "Les heures disponibles doivent être positives")
    .max(MAX_WEEKLY_HOURS, `Maximum ${MAX_WEEKLY_HOURS} heures par semaine`),
  bio: z.string().trim().max(1000, "1000 caractères maximum"),
  skills: z.array(
    z.object({
      skillId: z.string().min(1, "Choisissez une compétence"),
      level: z
        .number({ error: "Choisissez un niveau" })
        .int()
        .min(1, "Le niveau doit être compris entre 1 et 4")
        .max(4, "Le niveau doit être compris entre 1 et 4"),
    }),
  ),
});

export type MemberProfileFormValues = z.infer<typeof memberProfileSchema>;
