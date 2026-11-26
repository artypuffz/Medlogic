import { z } from "zod";

/** Route segment slug (matches the database slug CHECK constraint). */
export const slugSchema = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** `?q=` on the search page. Arrays (repeated params) use the first value. */
export const searchQuerySchema = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((value) => (Array.isArray(value) ? value[0] : value) ?? "")
  .pipe(z.string().trim().max(100));
