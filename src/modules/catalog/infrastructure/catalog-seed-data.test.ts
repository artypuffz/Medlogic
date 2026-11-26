import { describe, expect, it } from "vitest";

import {
  seedCategories,
  seedSubjects,
  seedTopicSubjectSlug,
  seedTopics,
} from "./catalog-seed-data";

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe("catalog seed data", () => {
  it("uses slugs that satisfy the database CHECK constraint", () => {
    const slugs = [...seedSubjects, ...seedCategories, ...seedTopics].map((item) => item.slug);
    for (const slug of slugs) expect(slug).toMatch(slugPattern);
  });

  it("has unique slugs per entity type", () => {
    for (const list of [seedSubjects, seedCategories, seedTopics]) {
      const slugs = list.map((item) => item.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("lists parents before children within the same subject", () => {
    const seen = new Map<string, string>();
    for (const category of seedCategories) {
      expect(seedSubjects.some((s) => s.slug === category.subjectSlug)).toBe(true);
      if (category.parentSlug !== null) {
        expect(seen.get(category.parentSlug)).toBe(category.subjectSlug);
      }
      seen.set(category.slug, category.subjectSlug);
    }
  });

  it("links every topic to at least one existing category", () => {
    const categorySlugs = new Set(
      seedCategories.filter((c) => c.subjectSlug === seedTopicSubjectSlug).map((c) => c.slug),
    );
    for (const topic of seedTopics) {
      expect(topic.categorySlugs.length).toBeGreaterThan(0);
      for (const slug of topic.categorySlugs) expect(categorySlugs.has(slug)).toBe(true);
    }
  });

  it("contains the requested catalog entries", () => {
    expect(seedSubjects.map((s) => s.name)).toEqual(["Dahiliye"]);
    expect(seedCategories.map((c) => c.name)).toEqual([
      "Kardiyoloji",
      "İskemik kalp hastalıkları",
      "Kalp yetersizliği",
      "Aritmiler",
    ]);
    expect(seedTopics.map((t) => t.name)).toEqual([
      "Akut koroner sendrom",
      "Kalp yetersizliği",
      "Atriyal fibrilasyon",
    ]);
  });
});
