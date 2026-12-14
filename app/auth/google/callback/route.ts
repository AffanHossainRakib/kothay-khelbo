import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { decodeOAuthState, GOOGLE_OAUTH_COOKIE } from "@/lib/auth/google";
import { exchangeGoogleCode, googleLogin } from "@/lib/auth/google-server";
import { afterLogin, safeNext } from "@/lib/auth/routes";
import { setSessionCookies } from "@/lib/auth/session";
import { ApiRequestError } from "@/lib/errors";
import type { AuthResult } from "@/types/user";

// Google sends the browser back here with a one-time code. We check the state
// cookie, exchange the code on the server (the client secret never reaches the
// browser), then log in through the API exactly as the old Google action did.
function fail(reason: "cancelled" | "failed" | "not_allowed"): never {
  redirect(`/login?googleError=${reason}`);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const jar = await cookies();
  const stored = decodeOAuthState(jar.get(GOOGLE_OAUTH_COOKIE)?.value);

  // Single use: every callback clears the state, success or failure.
  jar.set(GOOGLE_OAUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/auth/google",
    maxAge: 0,
  });

  // The user pressed Cancel or Deny on Google's screen.
  const error = params.get("error");
  if (error) fail(error === "access_denied" ? "cancelled" : "failed");

  const code = params.get("code");
  const state = params.get("state");
  if (!code || !state || !stored || state !== stored.state) fail("failed");

  let result: AuthResult;
  try {
    const idToken = await exchangeGoogleCode(code, request.nextUrl.origin);
    result = await googleLogin(idToken);
  } catch (err) {
    // Owner/admin emails: the API explains that Google is for players only.
    if (err instanceof ApiRequestError && err.status === 403)
      fail("not_allowed");
    fail("failed");
  }

  await setSessionCookies(result);
  // Outside the try: redirect() works by throwing.
  redirect(afterLogin(result.user, safeNext(stored.next)));
}
