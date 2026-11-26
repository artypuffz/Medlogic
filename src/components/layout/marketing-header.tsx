import Link from "next/link";

import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

import { BrandLink } from "./brand-link";

export function MarketingHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <BrandLink />
        <nav aria-label={tr.nav.mainNavigation} className="ml-auto flex items-center gap-1">
          <Button variant="ghost" asChild className="hidden sm:inline-flex">
            <Link href="/dersler">{tr.nav.subjects}</Link>
          </Button>
          <ThemeSwitcher />
          <Button variant="outline" asChild>
            <Link href="/giris">{tr.nav.signIn}</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
