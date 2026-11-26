import { Search, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { CardGridSkeleton } from "@/components/feedback/loading-skeletons";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { SearchForm } from "@/components/navigation/search-form";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";
import { catalogService, searchQuerySchema, TopicCard } from "@/modules/catalog";

export const metadata: Metadata = { title: tr.search.pageTitle };

export default function SearchPage({ searchParams }: PageProps<"/ara">) {
  return (
    <PageContainer>
      <PageHeader title={tr.search.pageTitle} description={tr.search.pageLead} />
      {/* searchParams are request-time data: stream them behind Suspense. */}
      <Suspense fallback={<CardGridSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function SearchResults({ searchParams }: Pick<PageProps<"/ara">, "searchParams">) {
  const parsed = searchQuerySchema.safeParse((await searchParams).q);
  const query = parsed.success ? parsed.data : "";

  return (
    <div className="space-y-8">
      <div className="max-w-xl space-y-2">
        <SearchForm id="page-search" defaultValue={query} />
        <p className="text-xs text-muted-foreground">{tr.search.scopeNote}</p>
        {!parsed.success && (
          <p role="alert" className="text-sm text-destructive">
            {tr.search.invalidQuery}
          </p>
        )}
      </div>
      <Results query={query} />
    </div>
  );
}

function Results({ query }: { query: string }) {
  if (!query) {
    return (
      <EmptyState
        icon={Search}
        title={tr.search.emptyQueryTitle}
        description={tr.search.emptyQueryBody}
      />
    );
  }

  const { categories, topics } = catalogService.search(query);
  if (categories.length === 0 && topics.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={tr.search.noResultsTitle}
        description={tr.search.noResultsBody}
        action={
          <Button variant="outline" asChild>
            <Link href="/dersler">{tr.nav.subjects}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8" data-testid="search-results">
      <h2 className="text-lg font-semibold">{tr.search.resultsFor(query)}</h2>
      {categories.length > 0 && (
        <section aria-labelledby="category-results" className="space-y-3">
          <h3 id="category-results" className="font-medium">
            {tr.search.categories}
          </h3>
          <ul className="divide-y rounded-xl border bg-card">
            {categories.map((category) => (
              <li key={category.href}>
                <Link
                  href={category.href}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  <span className="font-medium">{category.name}</span>
                  <span className="text-muted-foreground">{category.context}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {topics.length > 0 && (
        <section aria-labelledby="topic-results" className="space-y-3">
          <h3 id="topic-results" className="font-medium">
            {tr.search.topics}
          </h3>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <li key={topic.slug}>
                <TopicCard topic={topic} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
