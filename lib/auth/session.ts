import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { AuthTokens, Me } from "@/types/user";
import { apiFetch, apiFetchPage } from "../api";
import { ApiRequestError } from "../errors";
import { clientIpHeaders } from "../request-ip";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  sessionCookieOptions,
} from "./token";

// Server-only session helpers. Tokens live in this app's httpOnly cookies;
// proxy.ts keeps the access token fresh before any page or action runs.

// Only Server Actions and Route Handlers may call these (Next.js can't set
// cookies while a Server Component renders).
export async function setSessionCookies(tokens: AuthTokens) {
  const jar = await cookies();
  jar.set(
    ACCESS_TOKEN_COOKIE,
    tokens.accessToken,
    sessionCookieOptions(tokens.accessToken),
  );
  if (tokens.refreshToken) {
    jar.set(
      REFRESH_TOKEN_COOKIE,
      tokens.refreshToken,
      sessionCookieOptions(tokens.refreshToken),
    );
  }
}

export async function clearSessionCookies() {
  const jar = await cookies();
  jar.delete(ACCESS_TOKEN_COOKIE);
  jar.delete(REFRESH_TOKEN_COOKIE);
}

async function bearer(init?: RequestInit) {
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  const headers = new Headers(init?.headers);
  if (token) headers.set("authorization", `Bearer ${token}`);
  for (const [k, v] of Object.entries(await clientIpHeaders()))
    headers.set(k, v);
  return { ...init, headers, cache: "no-store" as const };
}

// apiFetch as the logged-in user. A 401 here means the session is really dead
// (proxy.ts already refreshed an expiring token), e.g. the password was changed
// on another device: /session-expired clears the cookies and goes to /login.
export async function authFetch<T>(path: string, init?: RequestInit) {
  try {
    return await apiFetch<T>(path, await bearer(init));
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) {
      redirect("/session-expired");
    }
    throw err;
  }
}

// authFetch for list endpoints: `data` plus the pagination `meta`.
export async function authFetchPage<T>(path: string) {
  try {
    return await apiFetchPage<T>(path, await bearer());
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) {
      redirect("/session-expired");
    }
    throw err;
  }
}

// The logged-in user, or null. No cookie → no API call, so pages for visitors
// cost nothing. `cache` makes the header and the page share one request.
export const getMe = cache(async (): Promise<Me | null> => {
  if (!(await cookies()).has(ACCESS_TOKEN_COOKIE)) return null;
  try {
    return await apiFetch<Me>("/users/me", await bearer());
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) return null;
    throw err;
  }
});
