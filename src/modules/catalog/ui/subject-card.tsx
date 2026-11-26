import { BookOpen, ChevronRight } from "lucide-react";

import { tr } from "@/i18n/tr";

import { routes } from "../application/catalog-service";
import type { SubjectSummary } from "../domain/types";
import { CardLink } from "./card-link";

export function SubjectCard({ subject }: { subject: SubjectSummary }) {
  return (
    <CardLink href={routes.subject(subject.slug)}>
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <BookOpen className="size-4" aria-hidden="true" />
        </span>
        <h3 className="flex-1 font-medium">{subject.name}</h3>
        <ChevronRight
          className="size-4 text-muted-foreground group-hover:text-foreground"
          aria-hidden="true"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {tr.counts.categories(subject.categoryCount)} · {tr.counts.topics(subject.topicCount)}
      </p>
    </CardLink>
  );
}
