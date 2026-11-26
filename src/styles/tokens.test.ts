import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * WCAG 2.1 contrast checks for the semantic design tokens in globals.css.
 * Text pairs need >= 4.5:1 (AA, normal text); non-text UI (focus rings,
 * indicators, input borders) needs >= 3:1.
 */

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function readBlock(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  if (start === -1) throw new Error(`Missing ${selector} block`);
  const end = css.indexOf("\n}", start);
  const tokens: Record<string, string> = {};
  for (const match of css.slice(start, end).matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)) {
    const [, name, value] = match;
    if (name && value) tokens[name] = value;
  }
  return tokens;
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const textPairs: ReadonlyArray<[string, string]> = [
  ["foreground", "background"],
  ["foreground", "card"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["accent-foreground", "accent"],
  ["destructive", "background"],
  ["destructive", "card"],
  ["destructive-foreground", "destructive"],
  ["primary", "background"],
  ["primary", "card"],
  ["brand-accent-text", "background"],
  ["brand-accent-text", "card"],
  ["success-text", "background"],
  ["success-text", "card"],
  ["success-text", "success-muted"],
  ["premium-foreground", "premium"],
  ["notice-foreground", "notice"],
  ["sidebar-foreground", "sidebar"],
  ["sidebar-accent-foreground", "sidebar-accent"],
  ["sidebar-primary-foreground", "sidebar-primary"],
];

const nonTextPairs: ReadonlyArray<[string, string]> = [
  ["ring", "background"],
  ["ring", "card"],
  ["brand-accent", "background"],
  ["success", "card"],
  ["primary", "muted"],
  ["input", "card"],
];

describe.each([":root", ".dark"])("design tokens (%s)", (selector) => {
  const tokens = readBlock(selector);

  it.each(textPairs)("%s on %s meets 4.5:1", (fg, bg) => {
    expect(tokens[fg], fg).toBeDefined();
    expect(tokens[bg], bg).toBeDefined();
    expect(contrast(tokens[fg] ?? "", tokens[bg] ?? "")).toBeGreaterThanOrEqual(4.5);
  });

  it.each(nonTextPairs)("%s on %s meets 3:1", (fg, bg) => {
    expect(contrast(tokens[fg] ?? "", tokens[bg] ?? "")).toBeGreaterThanOrEqual(3);
  });
});

describe("brand palette", () => {
  it("keeps the specified brand colors in the light theme", () => {
    const light = readBlock(":root");
    expect(light.primary).toBe("#164e63");
    expect(light["brand-accent"]).toBe("#0891b2");
    expect(light.background).toBe("#f8fafc");
    expect(light.foreground).toBe("#0f172a");
    expect(light.success).toBe("#16a34a");
    expect(light.destructive).toBe("#dc2626");
  });
});
