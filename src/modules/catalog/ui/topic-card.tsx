import { FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { tr } from "@/i18n/tr";
import { AccessBadge } from "@/modules/entitlements";

import { routes } from "../application/catalog-service";
import type { TopicSummary } from "../domain/types";
import { CardLink } from "./card-link";

export function TopicCard({ topic }: { topic: TopicSummary }) {
  return (
    <CardLink href={routes.topic(topic.slug)}>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <FileText className="size-4" aria-hidden="true" />
        </span>
        <h3 className="flex-1 pt-1.5 font-medium">{topic.name}</h3>
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        <AccessBadge tier={topic.accessTier} />
        {topic.publicationState === "NOT_PUBLISHED" && (
          <Badge variant="outline">{tr.topic.notPublishedBadge}</Badge>
        )}
      </div>
    </CardLink>
  );
}
