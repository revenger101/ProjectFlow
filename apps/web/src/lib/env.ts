import { z } from "zod";

/**
 * Public environment variables, validated once.
 * NEXT_PUBLIC_* variables are inlined at build time, so they must be read
 * with their full name (process.env.NEXT_PUBLIC_API_URL), never dynamically.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url({ message: "NEXT_PUBLIC_API_URL doit être une URL valide (voir .env.example)" }),
});

export const env = publicEnvSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

/** Base URL of the API, e.g. http://localhost:3001/api */
export const API_URL = env.NEXT_PUBLIC_API_URL;
