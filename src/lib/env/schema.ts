import { z } from "zod";

/**
 * Environment variable schemas.
 *
 * This file is intentionally free of `server-only` so it can be unit tested.
 * Runtime access goes through `@/lib/env/server` (server-only) or
 * `@/lib/env/public` (safe for the browser).
 */

const postgresUrl = z
  .url({ protocol: /^postgres(ql)?$/ })
  .describe("PostgreSQL connection string (postgresql://...)");

/** Variables that must never reach the browser. */
export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Pooled connection used by the application at runtime. */
  DATABASE_URL: postgresUrl,
  /** Direct (non-pooled) connection used by the Prisma CLI for migrations. */
  DIRECT_URL: postgresUrl.optional(),
});

/**
 * Variables exposed to the browser. Must be prefixed with NEXT_PUBLIC_ and
 * must never contain secrets. Supabase values become required in milestone M2.
 */
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type PublicEnv = z.infer<typeof publicEnvSchema>;

export class EnvValidationError extends Error {
  constructor(scope: "server" | "public", issues: readonly z.core.$ZodIssue[]) {
    // Only variable names and messages are reported, never values.
    const details = issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    super(`Invalid ${scope} environment variables:\n${details}`);
    this.name = "EnvValidationError";
  }
}

type EnvSource = Record<string, string | undefined>;

/** Treat empty strings as unset so blank lines in `.env` do not pass validation. */
function normalize(source: EnvSource): EnvSource {
  return Object.fromEntries(
    Object.entries(source).map(([key, value]) => [key, value === "" ? undefined : value]),
  );
}

export function parseServerEnv(source: EnvSource): ServerEnv {
  const result = serverEnvSchema.safeParse(normalize(source));
  if (!result.success) throw new EnvValidationError("server", result.error.issues);
  return result.data;
}

export function parsePublicEnv(source: EnvSource): PublicEnv {
  const result = publicEnvSchema.safeParse(normalize(source));
  if (!result.success) throw new EnvValidationError("public", result.error.issues);
  return result.data;
}
