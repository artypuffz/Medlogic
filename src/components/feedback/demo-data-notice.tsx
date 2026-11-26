import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { tr } from "@/i18n/tr";

/** Required next to any illustrative (non-real) data. */
export function DemoDataBadge() {
  return (
    <Badge className="bg-notice text-notice-foreground" data-testid="demo-data-badge">
      <FlaskConical aria-hidden="true" />
      {tr.demo.badge}
    </Badge>
  );
}

export function DemoDataNotice({ children }: { children: string }) {
  return (
    <p className="flex items-start gap-2 rounded-md bg-notice px-3 py-2 text-sm text-notice-foreground">
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
