import { ChevronRight, FolderOpen } from "lucide-react";

import { tr } from "@/i18n/tr";

import { routes } from "../application/catalog-service";
import type { CategoryNode } from "../domain/types";
import { CardLink } from "./card-link";

export function CategoryCard({ category }: { category: CategoryNode }) {
  const details = [
    category.children.length > 0 ? tr.counts.subcategories(category.children.length) : null,
    tr.counts.topics(category.topics.length),
  ].filter(Boolean);

  return (
    <CardLink href={routes.category(category.subjectSlug, category.slug)}>
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <FolderOpen className="size-4" aria-hidden="true" />
        </span>
        <h3 className="flex-1 font-medium">{category.name}</h3>
        <ChevronRight
          className="size-4 text-muted-foreground group-hover:text-foreground"
          aria-hidden="true"
        />
      </div>
      <p className="text-sm text-muted-foreground">{details.join(" · ")}</p>
    </CardLink>
  );
}
