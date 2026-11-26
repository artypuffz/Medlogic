import { FileClock, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";
import { catalogService, slugSchema } from "@/modules/catalog";
import { AccessBadge } from "@/modules/entitlements";

export function generateStaticParams() {
  return catalogService.listTopicParams();
}

function load(topicSlug: string) {
  const slug = slugSchema.safeParse(topicSlug);
  return slug.success ? catalogService.getTopic(slug.data) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/konular/[topicSlug]">): Promise<Metadata> {
  const detail = load((await params).topicSlug);
  return detail ? { title: detail.topic.name } : {};
}

/**
 * Topic placeholder. No topic has a published (reviewed) version yet, so no
 * medical content exists to render. When content arrives, premium bodies
 * must be gated server-side by the entitlements module before rendering.
 */
export default async function TopicPage({ params }: PageProps<"/konular/[topicSlug]">) {
  const detail = load((await params).topicSlug);
  if (!detail) notFound();
  const { topic, categories, breadcrumbs } = detail;
  const primaryCategory = categories[0];

  return (
    <PageContainer>
      <PageHeader
        title={topic.name}
        breadcrumbs={breadcrumbs}
        meta={
          <>
            <AccessBadge tier={topic.accessTier} />
            {topic.publicationState === "NOT_PUBLISHED" && (
              <Badge variant="outline">{tr.topic.notPublishedBadge}</Badge>
            )}
          </>
        }
      />

      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{tr.topic.categoriesLabel}:</span>
          {categories.map((category) => (
            <Badge key={category.slug} variant="secondary" asChild>
              <Link href={category.href}>{category.name}</Link>
            </Badge>
          ))}
        </div>
      )}

      <EmptyState
        icon={FileClock}
        title={tr.topic.notPublishedTitle}
        description={tr.topic.notPublishedBody}
        action={
          primaryCategory && (
            <Button variant="outline" asChild>
              <Link href={primaryCategory.href}>{tr.topic.backToCategory}</Link>
            </Button>
          )
        }
      />

      {topic.accessTier === "PREMIUM" && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {tr.topic.premiumNote}
        </p>
      )}
    </PageContainer>
  );
}
