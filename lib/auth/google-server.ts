import type { AuthResult } from "../../types/user";
import { apiFetch } from "../api";
import { clientIpHeaders } from "../request-ip";
import { googleCallbackUri } from "./google";

const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

// Exchanges the one-time authorization code for tokens. Google returns the ID
// token only because the auth URL requests the `openid` scope.
export async function exchangeGoogleCode(
  code: string,
  origin: string,
): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth is not configured");
  }

  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: googleCallbackUri(origin),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Google token exchange failed (${res.status})`);
  }
  const body = (await res.json()) as { id_token?: unknown };
  if (typeof body.id_token !== "string" || !body.id_token) {
    throw new Error("Google token exchange returned no ID token");
  }
  return body.id_token;
}

// The API verifies the ID token (signature, audience, expiry); this app never
// trusts the Google profile on its own. Same call the old googleLogin action
// made, so the backend contract is unchanged.
export async function googleLogin(idToken: string) {
  return apiFetch<AuthResult>("/auth/google", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(await clientIpHeaders()),
    },
    body: JSON.stringify({ idToken }),
  });
}
