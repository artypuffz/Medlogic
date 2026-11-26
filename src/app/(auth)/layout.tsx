import { BrandLink } from "@/components/layout/brand-link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SkipLink } from "@/components/layout/skip-link";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-col">
      <SkipLink />
      <header className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLink />
        <ThemeSwitcher />
      </header>
      <main
        id="main-content"
        className="flex flex-1 items-start justify-center px-4 py-10 sm:py-16"
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
