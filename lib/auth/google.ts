// Google OAuth 2.0 (authorization code redirect) helpers shared by the two
// route handlers. Pure functions only — no next/headers import — so
// test/lib/google.test.ts can run under Node's test runner.

export const GOOGLE_OAUTH_COOKIE = "google_oauth";
export const GOOGLE_OAUTH_MAX_AGE = 10 * 60; // seconds

const AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const CALLBACK_PATH = "/auth/google/callback";

// What the start route remembers in the httpOnly cookie for the callback.
export type GoogleOAuthState = { state: string; next: string | null };

export function googleCallbackUri(origin: string) {
  return `${origin}${CALLBACK_PATH}`;
}

// The URL the browser is sent to. `state` comes back from Google untouched;
// `prompt=select_account` always shows the chooser (no silent account reuse).
export function buildGoogleAuthUrl({
  clientId,
  origin,
  state,
}: {
  clientId: string;
  origin: string;
  state: string;
}) {
  const url = new URL(AUTH_ENDPOINT);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", googleCallbackUri(origin));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

// One cookie, encoded so the value is safe for Set-Cookie. The `state` guards
// against forged callbacks; `next` never travels through Google's URL.
export function encodeOAuthState({ state, next }: GoogleOAuthState) {
  return Buffer.from(JSON.stringify({ state, next }), "utf8").toString(
    "base64url",
  );
}

export function decodeOAuthState(
  value: string | undefined,
): GoogleOAuthState | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    );
    if (typeof parsed !== "object" || parsed === null) return null;
    const { state, next } = parsed as Record<string, unknown>;
    if (typeof state !== "string" || state.length === 0) return null;
    if (next !== null && typeof next !== "string") return null;
    return { state, next };
  } catch {
    return null;
  }
}
