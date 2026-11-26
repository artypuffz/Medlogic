/**
 * Idempotent catalog seed. Safe to run repeatedly: rows are matched by slug,
 * existing rows only get their name/position/parent refreshed, nothing is
 * deleted, and no medical content or topic versions are created.
 *
 * Run with `npm run db:seed` (requires DATABASE_URL).
 */
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { parseServerEnv } from "../src/lib/env/schema";
import {
  seedCategories,
  seedSubjects,
  seedTopicSubjectSlug,
  seedTopics,
} from "../src/modules/catalog/infrastructure/catalog-seed-data";

async function main(): Promise<void> {
  const env = parseServerEnv(process.env);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DIRECT_URL ?? env.DATABASE_URL }),
  });

  try {
    await prisma.$transaction(async (tx) => {
      const subjectIds = new Map<string, string>();
      for (const subject of seedSubjects) {
        const row = await tx.subject.upsert({
          where: { slug: subject.slug },
          create: subject,
          update: { name: subject.name, position: subject.position },
          select: { id: true },
        });
        subjectIds.set(subject.slug, row.id);
      }

      const categoryIds = new Map<string, string>();
      for (const category of seedCategories) {
        const subjectId = subjectIds.get(category.subjectSlug);
        if (!subjectId) throw new Error(`Unknown subject: ${category.subjectSlug}`);
        const parentId = category.parentSlug ? categoryIds.get(category.parentSlug) : null;
        if (parentId === undefined) throw new Error(`Unknown parent: ${category.parentSlug}`);

        const data = { name: category.name, position: category.position, parentId };
        const row = await tx.category.upsert({
          where: { subjectId_slug: { subjectId, slug: category.slug } },
          create: { ...data, subjectId, slug: category.slug },
          update: data,
          select: { id: true },
        });
        categoryIds.set(category.slug, row.id);
      }

      const topicSubjectId = subjectIds.get(seedTopicSubjectSlug);
      if (!topicSubjectId) throw new Error(`Unknown subject: ${seedTopicSubjectSlug}`);

      for (const topic of seedTopics) {
        // accessTier is left at its fail-closed default (PREMIUM) on create and
        // never overwritten, so editorial decisions survive re-seeding.
        const row = await tx.topic.upsert({
          where: { slug: topic.slug },
          create: { slug: topic.slug, name: topic.name },
          update: { name: topic.name },
          select: { id: true },
        });

        for (const [position, categorySlug] of topic.categorySlugs.entries()) {
          const categoryId = categoryIds.get(categorySlug);
          if (!categoryId) throw new Error(`Unknown category: ${categorySlug}`);
          await tx.topicCategory.upsert({
            where: { topicId_categoryId: { topicId: row.id, categoryId } },
            create: { topicId: row.id, categoryId, position },
            update: { position },
          });
        }
      }
    });

    console.warn(
      `Seed complete: ${seedSubjects.length} subject(s), ${seedCategories.length} categories, ` +
        `${seedTopics.length} topics. No medical content was created.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
