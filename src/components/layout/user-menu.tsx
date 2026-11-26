"use client";

import { LogIn, Settings, UserRound } from "lucide-react";
import Link from "next/link";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { tr } from "@/i18n/tr";

/**
 * Profile menu. Authentication is not implemented yet (milestone M2), so it
 * always renders the guest state; unavailable items are disabled and labelled.
 */
export function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label={tr.userMenu.open}
          data-testid="user-menu-trigger"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-muted text-muted-foreground">
              <UserRound className="size-4" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground">{tr.userMenu.guest}</span>
          <span className="text-xs font-normal text-muted-foreground">{tr.userMenu.guestHint}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/giris">
            <LogIn aria-hidden="true" />
            {tr.userMenu.signIn}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>
          <UserRound aria-hidden="true" />
          <span className="flex-1">{tr.userMenu.profile}</span>
          <Badge variant="outline">{tr.userMenu.comingSoon}</Badge>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Settings aria-hidden="true" />
          <span className="flex-1">{tr.userMenu.settings}</span>
          <Badge variant="outline">{tr.userMenu.comingSoon}</Badge>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
