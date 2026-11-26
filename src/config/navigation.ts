import {
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  Search,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { tr } from "@/i18n/tr";

export type NavItem = { href: string; label: string; icon: LucideIcon };

/** Implemented destinations. */
export const primaryNavigation: readonly NavItem[] = [
  { href: "/panel", label: tr.nav.dashboard, icon: LayoutDashboard },
  { href: "/dersler", label: tr.nav.subjects, icon: BookOpen },
  { href: "/ara", label: tr.nav.search, icon: Search },
];

/** Planned features. Rendered as non-interactive "Yakında" entries, never as links. */
export const upcomingNavigation: ReadonlyArray<Omit<NavItem, "href">> = [
  { label: tr.nav.questionBank, icon: ClipboardList },
  { label: tr.nav.clinicalCases, icon: Stethoscope },
];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
