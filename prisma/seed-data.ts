/**
 * Catalog seed data: navigational structure only.
 *
 * This file intentionally contains NO medical content, NO topic versions and
 * NO source references. Topic names are navigation labels, not medical
 * claims. Educational content is created by editors through the editorial
 * workflow (DRAFT -> review -> publish); see docs/CONTENT_STANDARD.md.
 */

export type SeedSubject = { slug: string; name: string; position: number };

export type SeedCategory = {
  slug: string;
  name: string;
  subjectSlug: string;
  /** Slug of the parent category in the same subject; null for a root. */
  parentSlug: string | null;
  position: number;
};

export type SeedTopic = {
  slug: string;
  name: string;
  /** Category slugs (same subject) this topic belongs to. */
  categorySlugs: readonly string[];
};

export const seedSubjects: readonly SeedSubject[] = [
  { slug: "dahiliye", name: "Dahiliye", position: 0 },
];

/** Ordered so that parents always precede their children. */
export const seedCategories: readonly SeedCategory[] = [
  {
    slug: "kardiyoloji",
    name: "Kardiyoloji",
    subjectSlug: "dahiliye",
    parentSlug: null,
    position: 0,
  },
  {
    slug: "iskemik-kalp-hastaliklari",
    name: "İskemik kalp hastalıkları",
    subjectSlug: "dahiliye",
    parentSlug: "kardiyoloji",
    position: 0,
  },
  {
    slug: "kalp-yetersizligi",
    name: "Kalp yetersizliği",
    subjectSlug: "dahiliye",
    parentSlug: "kardiyoloji",
    position: 1,
  },
  {
    slug: "aritmiler",
    name: "Aritmiler",
    subjectSlug: "dahiliye",
    parentSlug: "kardiyoloji",
    position: 2,
  },
];

export const seedTopicSubjectSlug = "dahiliye";

export const seedTopics: readonly SeedTopic[] = [
  {
    slug: "akut-koroner-sendrom",
    name: "Akut koroner sendrom",
    categorySlugs: ["iskemik-kalp-hastaliklari"],
  },
  {
    slug: "kalp-yetersizligi",
    name: "Kalp yetersizliği",
    categorySlugs: ["kalp-yetersizligi"],
  },
  {
    slug: "atriyal-fibrilasyon",
    name: "Atriyal fibrilasyon",
    categorySlugs: ["aritmiler"],
  },
];
