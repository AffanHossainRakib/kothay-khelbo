import type { Role } from "../../types/user.ts";

// The web app's own httpOnly cookies (set by Server Actions and proxy.ts).
export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

export type TokenClaims = {
  userId: string;
  role: Role;
  mustChangePassword: boolean;
  exp: number; // seconds since 1970
};

const ROLES: Role[] = ["PLAYER", "OWNER", "ADMIN"];

// Reads a JWT payload WITHOUT checking the signature: the web app doesn't hold
// the secret. Good enough for redirects (proxy.ts) and cookie expiry; the API
// verifies every token for real and answers 401/403.
function readPayload(token: string | undefined): Record<string, unknown> {
  const part = token?.split(".")[1];
  if (!part) return {};
  try {
    const payload = JSON.parse(
      atob(part.replace(/-/g, "+").replace(/_/g, "/")),
    );
    return payload && typeof payload === "object" ? payload : {};
  } catch {
    return {};
  }
}

// Claims of an access token, or null if it isn't one.
export function decodeToken(token: string | undefined): TokenClaims | null {
  const p = readPayload(token);
  if (
    p.type !== "access" ||
    typeof p.userId !== "string" ||
    !ROLES.includes(p.role as Role) ||
    typeof p.exp !== "number"
  ) {
    return null;
  }
  return {
    userId: p.userId,
    role: p.role as Role,
    mustChangePassword: p.mustChangePassword === true,
    exp: p.exp,
  };
}

// Expired tokens count as no session.
export function liveClaims(token: string | undefined, now: number) {
  const claims = decodeToken(token);
  return claims && claims.exp * 1000 > now ? claims : null;
}

// Refresh a little early (60 s), so a token can't expire between proxy.ts and the API call.
export function needsRefresh(accessToken: string | undefined, now: number) {
  const claims = decodeToken(accessToken);
  return !claims || claims.exp * 1000 - now < 60_000;
}

// httpOnly: page JavaScript can't read it. The cookie lives exactly as long as
// the token (access or refresh), so there's no second duration to keep in sync.
export function sessionCookieOptions(token: string) {
  const exp = readPayload(token).exp;
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    ...(typeof exp === "number" ? { expires: new Date(exp * 1000) } : {}),
  };
}
