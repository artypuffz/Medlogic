"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { isActivePath, primaryNavigation, upcomingNavigation } from "@/config/navigation";
import { tr } from "@/i18n/tr";
import { cn } from "@/lib/utils";

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-1">
        {primaryNavigation.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div>
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
          {tr.nav.comingSoonSection}
        </p>
        <ul className="flex flex-col gap-1">
          {upcomingNavigation.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="flex min-h-10 items-center gap-3 px-3 text-sm text-muted-foreground"
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              <Badge variant="outline">{tr.nav.comingSoon}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
