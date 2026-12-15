import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "@projectflow/shared";
import { z } from "zod";

export const createProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Le nom du projet est obligatoire")
      .max(150, "Le nom du projet ne doit pas dépasser 150 caractères"),
    clientId: z.string().min(1, "Le client est obligatoire"),
    teamLeadId: z.string().min(1, "Le Team Lead est obligatoire"),
    description: z.string().max(5000, "Maximum 5000 caractères"),
    objectives: z.string().max(5000, "Maximum 5000 caractères"),
    startDate: z.string(),
    deadline: z.string(),
    budget: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) > 0),
        "Le budget doit être strictement positif",
      ),
    priority: z.enum(PROJECT_PRIORITIES),
    status: z.enum(PROJECT_STATUSES),
    technologiesText: z.string(),
    gitUrl: z
      .string()
      .trim()
      .refine((value) => {
        if (value === "") return true;
        try {
          const url = new URL(value);
          return url.protocol === "http:" || url.protocol === "https:";
        } catch {
          return false;
        }
      }, "L’URL du dépôt Git doit commencer par http:// ou https://"),
    memberIds: z.array(z.string()),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.deadline) {
      const start = new Date(data.startDate);
      const end = new Date(data.deadline);
      if (end.getTime() <= start.getTime()) {
        ctx.addIssue({
          code: "custom",
          path: ["deadline"],
          message: "La deadline doit être postérieure à la date de début",
        });
      }
    }
  });

export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
