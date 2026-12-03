import { type NextRequest, NextResponse } from "next/server";
import { guard } from "@/lib/auth/routes";
import {
  ACCESS_TOKEN_COOKIE,
  liveClaims,
  needsRefresh,
  REFRESH_TOKEN_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth/token";
import { forwardRequestHeaders } from "@/lib/proxy";

// Runs before every page, Server Action and /api (BFF) request.
// 1. Keeps the session alive: when the access token is missing or about to
//    expire, it swaps the refresh token for a new one, so the page, action or
//    BFF call that follows always has a fresh token (Server Components can't
//    set cookies themselves).
// 2. Route guard: sends visitors to /login, keeps each role in its own area,
//    and locks a temporary-password user to /change-password.
// The guard only reads the token (no signature check); the API still enforces
// every rule with 401/403.

// JSON body plus the visitor's IP and the shared secret (rate limits).
function refreshHeaders(incoming: Headers) {
  const headers = forwardRequestHeaders(
    incoming,
    undefined,
    process.env.INTERNAL_API_SECRET,
  );
  headers.set("content-type", "application/json");
  return headers;
}

// undefined = couldn't reach the API (keep the session), null = refused (log out).
async function refreshAccessToken(refreshToken: string, incoming: Headers) {
  try {
    const res = await fetch(`${process.env.API_URL}/auth/refresh`, {
      method: "POST",
      headers: refreshHeaders(incoming),
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return res.status >= 500 ? undefined : null;
    const body = (await res.json()) as { data?: { accessToken?: string } };
    return body.data?.accessToken ?? null;
  } catch {
    return undefined;
  }
}

export async function proxy(request: NextRequest) {
  let access = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  let fresh: string | null | undefined;

  if (refresh && needsRefresh(access, Date.now())) {
    fresh = await refreshAccessToken(refresh, request.headers);
    if (fresh) {
      access = fresh;
      // Updates the Cookie header the page / action / route handler will read.
      request.cookies.set(ACCESS_TOKEN_COOKIE, fresh);
    } else if (fresh === null) {
      access = undefined;
      request.cookies.delete(ACCESS_TOKEN_COOKIE);
      request.cookies.delete(REFRESH_TOKEN_COOKIE);
    }
  }

  const { pathname, search } = request.nextUrl;
  const target = pathname.startsWith("/api/")
    ? null
    : guard(pathname, search, liveClaims(access, Date.now()));

  const response = target
    ? NextResponse.redirect(new URL(target, request.url))
    : NextResponse.next({ request: { headers: request.headers } });

  if (fresh) {
    response.cookies.set(
      ACCESS_TOKEN_COOKIE,
      fresh,
      sessionCookieOptions(fresh),
    );
  } else if (fresh === null) {
    response.cookies.delete(ACCESS_TOKEN_COOKIE);
    response.cookies.delete(REFRESH_TOKEN_COOKIE);
  }
  return response;
}

export const config = {
  // Everything except build assets, images, metadata files and the logout route.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|opengraph-image|session-expired|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)",
  ],
};
