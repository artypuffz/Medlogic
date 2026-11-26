import { Activity } from "lucide-react";
import Link from "next/link";

import { tr } from "@/i18n/tr";
import { cn } from "@/lib/utils";

export function BrandLink({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 font-semibold text-foreground", className)}
      aria-label={`${tr.app.name} — ${tr.nav.home}`}
    >
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Activity className="size-4" aria-hidden="true" />
      </span>
      <span>{tr.app.name}</span>
    </Link>
  );
}
