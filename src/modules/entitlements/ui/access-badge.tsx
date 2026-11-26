import { Lock, LockOpen } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { tr } from "@/i18n/tr";

import type { AccessTier } from "../domain/access-tier";

/**
 * Visual indicator only. It never grants or hides anything: access decisions
 * are made server-side by the entitlements service (not implemented yet).
 */
export function AccessBadge({ tier }: { tier: AccessTier }) {
  if (tier === "PREMIUM") {
    return (
      <Badge className="bg-premium text-premium-foreground" data-testid="premium-badge">
        <Lock aria-hidden="true" />
        <span>{tr.access.premium}</span>
        <span className="sr-only"> — {tr.access.premiumDescription}</span>
      </Badge>
    );
  }
  return (
    <Badge className="bg-success-muted text-success-text">
      <LockOpen aria-hidden="true" />
      <span>{tr.access.free}</span>
    </Badge>
  );
}
