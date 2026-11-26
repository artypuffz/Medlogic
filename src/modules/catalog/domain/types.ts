/** Catalog read models (presentation-safe DTOs). No medical content. */

import type { AccessTier } from "@/modules/entitlements";

export type { AccessTier };

/** Whether a topic has a published, reviewed version. */
export type PublicationState = "PUBLISHED" | "NOT_PUBLISHED";

export type TopicSummary = {
  slug: string;
  name: string;
  accessTier: AccessTier;
  publicationState: PublicationState;
  /** Category slugs (within the same subject) that list this topic. */
  categorySlugs: readonly string[];
};

export type CategoryNode = {
  slug: string;
  name: string;
  subjectSlug: string;
  parentSlug: string | null;
  children: readonly CategoryNode[];
  topics: readonly TopicSummary[];
};

export type SubjectSummary = {
  slug: string;
  name: string;
  categoryCount: number;
  topicCount: number;
};

export type Crumb = { label: string; href: string };
