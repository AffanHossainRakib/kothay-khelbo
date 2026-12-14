import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildGoogleAuthUrl,
  decodeOAuthState,
  encodeOAuthState,
  googleCallbackUri,
} from "../../lib/auth/google.ts";

test("T10 (google): auth URL carries the callback, scope, state and chooser", () => {
  const url = new URL(
    buildGoogleAuthUrl({
      clientId: "client-123.apps.googleusercontent.com",
      origin: "http://localhost:3000",
      state: "state-abc",
    }),
  );

  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.pathname, "/o/oauth2/v2/auth");
  assert.equal(
    url.searchParams.get("client_id"),
    "client-123.apps.googleusercontent.com",
  );
  assert.equal(
    url.searchParams.get("redirect_uri"),
    "http://localhost:3000/auth/google/callback",
  );
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("scope"), "openid email profile");
  assert.equal(url.searchParams.get("state"), "state-abc");
  assert.equal(url.searchParams.get("prompt"), "select_account");
});

test("T10 (google): callback URI never doubles the slash", () => {
  assert.equal(
    googleCallbackUri("https://kothaykhelbo.itsaffan.com"),
    "https://kothaykhelbo.itsaffan.com/auth/google/callback",
  );
});

test("T10 (google): state cookie round-trips next and null", () => {
  const withNext = { state: "abc", next: "/dashboard/payments?page=2" };
  assert.deepEqual(decodeOAuthState(encodeOAuthState(withNext)), withNext);
  assert.deepEqual(
    decodeOAuthState(encodeOAuthState({ state: "xyz", next: null })),
    { state: "xyz", next: null },
  );
});

test("T10 (google): malformed state cookies are rejected", () => {
  assert.equal(decodeOAuthState(undefined), null);
  assert.equal(decodeOAuthState(""), null);
  assert.equal(decodeOAuthState("not json"), null);
  assert.equal(
    decodeOAuthState(Buffer.from(JSON.stringify({})).toString("base64url")),
    null,
  );
  assert.equal(
    decodeOAuthState(
      Buffer.from(JSON.stringify({ state: 1, next: null })).toString(
        "base64url",
      ),
    ),
    null,
  );
  assert.equal(
    decodeOAuthState(
      Buffer.from(JSON.stringify({ state: "abc", next: 5 })).toString(
        "base64url",
      ),
    ),
    null,
  );
  assert.equal(
    decodeOAuthState(
      Buffer.from(JSON.stringify({ state: "", next: null })).toString(
        "base64url",
      ),
    ),
    null,
  );
});
