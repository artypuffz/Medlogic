import "server-only";

import { parseServerEnv, type ServerEnv } from "./schema";

let cached: ServerEnv | undefined;

/**
 * Validated server environment. Parsed lazily on first use so that pages that
 * do not touch the database can still build without database configuration.
 * Throws `EnvValidationError` with variable names (never values) when invalid.
 */
export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}
