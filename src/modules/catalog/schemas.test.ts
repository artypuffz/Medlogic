import { describe, expect, it } from "vitest";

import { searchQuerySchema, slugSchema } from "./schemas";

describe("catalog schemas", () => {
  it("normalises the search query", () => {
    expect(searchQuerySchema.parse(undefined)).toBe("");
    expect(searchQuerySchema.parse("  kalp ")).toBe("kalp");
    expect(searchQuerySchema.parse(["aritmi", "x"])).toBe("aritmi");
    expect(searchQuerySchema.safeParse("a".repeat(101)).success).toBe(false);
  });

  it("accepts only database-compatible slugs", () => {
    expect(slugSchema.safeParse("atriyal-fibrilasyon").success).toBe(true);
    expect(slugSchema.safeParse("../etc").success).toBe(false);
    expect(slugSchema.safeParse("Kardiyoloji").success).toBe(false);
  });
});
