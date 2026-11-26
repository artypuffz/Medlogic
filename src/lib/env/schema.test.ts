import { describe, expect, it } from "vitest";

import { EnvValidationError, parsePublicEnv, parseServerEnv } from "./schema";

describe("parseServerEnv", () => {
  it("accepts a valid PostgreSQL connection string", () => {
    const env = parseServerEnv({
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://user:pass@localhost:5432/medlogic",
    });
    expect(env.DATABASE_URL).toBe("postgresql://user:pass@localhost:5432/medlogic");
    expect(env.DIRECT_URL).toBeUndefined();
  });

  it("rejects a missing DATABASE_URL without leaking values", () => {
    expect(() => parseServerEnv({ NODE_ENV: "test", DATABASE_URL: "" })).toThrow(
      EnvValidationError,
    );
  });

  it("rejects non-PostgreSQL URLs and never echoes the secret value", () => {
    const secret = "mysql://user:super-secret@localhost/db";
    let message = "";
    try {
      parseServerEnv({ DATABASE_URL: secret });
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }
    expect(message).toContain("DATABASE_URL");
    expect(message).not.toContain("super-secret");
  });
});

describe("parsePublicEnv", () => {
  it("applies defaults when optional values are absent", () => {
    const env = parsePublicEnv({});
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeUndefined();
  });
});
