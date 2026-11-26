import { HeartPulse } from "lucide-react";
import Link from "next/link";

import { tr } from "@/i18n/tr";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold"
          aria-label={`${tr.app.name} — ${tr.nav.home}`}
        >
          <HeartPulse className="size-5 text-primary" aria-hidden="true" />
          <span>{tr.app.name}</span>
        </Link>
      </div>
    </header>
  );
}
