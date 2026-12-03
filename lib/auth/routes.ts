import type { Role } from "../../types/user.ts";

// Each role has exactly one area of the app.
export const HOME_FOR: Record<Role, string> = {
  PLAYER: "/dashboard",
  OWNER: "/owner",
  ADMIN: "/admin",
};

export const PROFILE_FOR: Record<Role, string> = {
  PLAYER: "/dashboard/profile",
  OWNER: "/owner/profile",
  ADMIN: "/admin/profile",
};

const AREAS = Object.entries(HOME_FOR) as [Role, string][];

// Pages only for logged-out visitors.
const GUEST_ONLY = ["/login", "/register", "/forgot-password"];
const CHANGE_PASSWORD = "/change-password";

const within = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

// Only a path on this site ("/owner?x=1"); never "//evil.com", "/\evil.com" or "https://…".
export function safeNext(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || /^\/[/\\]/.test(next)) return null;
  return next;
}

type Session = { role: Role; mustChangePassword: boolean } | null;

// Where to send someone right after logging in.
export function afterLogin(
  session: NonNullable<Session>,
  next?: string | null,
) {
  if (session.mustChangePassword) return CHANGE_PASSWORD;
  const target = safeNext(next);
  // A `next` inside another role's area would only bounce, so use the own home.
  const otherArea = AREAS.some(
    ([role, base]) => role !== session.role && target && within(target, base),
  );
  return target && !otherArea ? target : HOME_FOR[session.role];
}

// proxy.ts asks this for every page: a path to redirect to, or null to let it through.
// It's an optimistic check from the (unverified) token; the API still enforces 401/403.
export function guard(pathname: string, search: string, session: Session) {
  const area = AREAS.find(([, base]) => within(pathname, base));
  const guestOnly = GUEST_ONLY.some((p) => within(pathname, p));

  if (!session) {
    if (area || pathname === CHANGE_PASSWORD) {
      return `/login?next=${encodeURIComponent(pathname + search)}`;
    }
    return null;
  }

  // A temporary password locks the account to the change-password page.
  if (session.mustChangePassword) {
    if (pathname === CHANGE_PASSWORD) return null;
    return area || guestOnly ? CHANGE_PASSWORD : null;
  }

  const home = HOME_FOR[session.role];
  if (pathname === CHANGE_PASSWORD || guestOnly) return home;
  if (area && area[0] !== session.role) return home;
  return null;
}
