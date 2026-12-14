import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import {
  buildGoogleAuthUrl,
  encodeOAuthState,
  GOOGLE_OAUTH_COOKIE,
  GOOGLE_OAUTH_MAX_AGE,
} from "@/lib/auth/google";
import { safeNext } from "@/lib/auth/routes";

// Starts the Google sign-in redirect. The button is a plain link to this route:
// save a random state (and where to land afterwards) in an httpOnly cookie,
// then send the browser to Google's account chooser. No popup, no iframe.
export async function GET(request: NextRequest) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) redirect("/login?googleError=failed");

  const origin = request.nextUrl.origin;
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const state = randomBytes(32).toString("base64url");

  const jar = await cookies();
  jar.set(GOOGLE_OAUTH_COOKIE, encodeOAuthState({ state, next }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/auth/google",
    maxAge: GOOGLE_OAUTH_MAX_AGE,
  });

  redirect(buildGoogleAuthUrl({ clientId, origin, state }));
}
