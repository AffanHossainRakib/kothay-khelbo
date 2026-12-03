"use client";

import {
  CalendarDaysIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MapPinnedIcon,
  MenuIcon,
  UserRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { UserAvatar } from "@/components/account/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/auth/actions";
import { HOME_FOR, PROFILE_FOR } from "@/lib/auth/routes";
import type { Role } from "@/types/user";
import { publicNav } from "./nav-config";

// Role-based UI: each role gets the link to its own area.
const AREA_LINK = {
  PLAYER: { label: "My bookings", icon: CalendarDaysIcon },
  OWNER: { label: "My venues", icon: MapPinnedIcon },
  ADMIN: { label: "Admin", icon: LayoutDashboardIcon },
} satisfies Record<Role, unknown>;

export type MenuUser = {
  name: string;
  email: string;
  role: Role;
  photoUrl: string | null;
};

// The menu pill on the right of every header (Airbnb pattern): the site's
// pages, plus Log in / Sign up for visitors or the account links for users.
// Same menu on phones and desktop.
export function AccountDropdown({ user }: { user: MenuUser | null }) {
  const [pending, startTransition] = useTransition();
  const area = user ? AREA_LINK[user.role] : null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="h-11 gap-2.5 rounded-full pr-1.5 pl-3.5 hover:shadow-float aria-expanded:shadow-float"
        >
          <MenuIcon aria-hidden />
          {user ? (
            <UserAvatar
              name={user.name}
              photoUrl={user.photoUrl}
              className="size-8"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full bg-muted-foreground text-background"
            >
              <UserRoundIcon className="size-5" />
            </span>
          )}
          <span className="sr-only">
            {user ? `Account menu for ${user.name}` : "Menu and log in"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-64 rounded-xl py-2 shadow-lift"
      >
        {user && area ? (
          <>
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="truncate font-semibold text-foreground">
                {user.name}
              </span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href={HOME_FOR[user.role]}>
                  <area.icon />
                  {area.label}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={PROFILE_FOR[user.role]}>
                  <UserRoundIcon />
                  Profile
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        ) : (
          <DropdownMenuGroup>
            <DropdownMenuItem asChild className="font-semibold">
              <Link href="/login">Log in</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/register">Sign up</Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {publicNav.map((item) => (
            <DropdownMenuItem key={item.href} asChild>
              <Link href={item.href}>{item.label}</Link>
            </DropdownMenuItem>
          ))}
          {(!user || user.role === "PLAYER") && (
            <DropdownMenuItem asChild>
              <Link href="/list-your-venue">List your venue</Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        {user && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={pending}
              onSelect={() => startTransition(() => logout())}
            >
              <LogOutIcon />
              {pending ? "Logging out…" : "Log out"}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
