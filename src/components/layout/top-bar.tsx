import { Search } from "lucide-react";
import Link from "next/link";

import { SearchForm } from "@/components/navigation/search-form";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

import { BrandLink } from "./brand-link";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="flex h-14 items-center gap-2 px-4 sm:px-6">
        <MobileNav />
        <BrandLink href="/panel" className="lg:hidden" />
        <div className="ml-auto flex flex-1 items-center justify-end gap-1 md:ml-0 md:justify-between md:gap-4">
          <SearchForm className="hidden max-w-md md:block" />
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="md:hidden" asChild>
              <Link href="/ara" aria-label={tr.nav.search}>
                <Search aria-hidden="true" />
              </Link>
            </Button>
            <ThemeSwitcher />
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
