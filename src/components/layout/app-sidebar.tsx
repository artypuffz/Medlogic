import { NavLinks } from "@/components/navigation/nav-links";
import { tr } from "@/i18n/tr";

import { BrandLink } from "./brand-link";

/** Desktop sidebar (≥ lg, which includes iPad landscape). */
export function AppSidebar() {
  return (
    <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
      <div className="flex h-14 items-center border-b px-4">
        <BrandLink href="/panel" />
      </div>
      <nav aria-label={tr.nav.mainNavigation} className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks />
      </nav>
      <p className="border-t px-4 py-3 text-xs text-muted-foreground">{tr.app.tagline}</p>
    </aside>
  );
}
