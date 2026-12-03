import assert from "node:assert/strict";
import { test } from "node:test";
import {
  decodeToken,
  liveClaims,
  needsRefresh,
  sessionCookieOptions,
} from "../../../lib/auth/token.ts";

// A JWT-shaped string with any payload (the signature is never checked here).
const jwt = (payload: object) =>
  `x.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.sig`;

const now = Date.UTC(2026, 10, 22, 12);
const inSeconds = (s: number) => Math.floor(now / 1000) + s;
const access = (exp: number, extra: object = {}) =>
  jwt({ type: "access", userId: "u1", role: "OWNER", exp, ...extra });

test("T9 (account): decodes an access token's claims", () => {
  assert.deepEqual(
    decodeToken(access(inSeconds(600), { mustChangePassword: true })),
    {
      userId: "u1",
      role: "OWNER",
      mustChangePassword: true,
      exp: inSeconds(600),
    },
  );
  assert.equal(decodeToken(access(inSeconds(600)))?.mustChangePassword, false);
});

test("T9 (account): refuses garbage, refresh tokens and unknown roles", () => {
  assert.equal(decodeToken(undefined), null);
  assert.equal(decodeToken("garbage"), null);
  assert.equal(decodeToken("a.!!!.c"), null);
  assert.equal(
    decodeToken(jwt({ type: "refresh", userId: "u1", exp: 1 })),
    null,
  );
  assert.equal(decodeToken(access(1, { role: "ROOT" })), null);
});

test("T9 (account): refresh when missing, malformed or under 60 s left", () => {
  assert.equal(needsRefresh(undefined, now), true);
  assert.equal(needsRefresh("garbage", now), true);
  assert.equal(needsRefresh(access(inSeconds(-5)), now), true);
  assert.equal(needsRefresh(access(inSeconds(30)), now), true);
  assert.equal(needsRefresh(access(inSeconds(600)), now), false);
});

test("T9 (account): an expired token is no session", () => {
  assert.equal(liveClaims(access(inSeconds(-1)), now), null);
  assert.equal(liveClaims(access(inSeconds(60)), now)?.role, "OWNER");
});

test("T9 (account): the cookie expires with the token, refresh tokens included", () => {
  const refresh = jwt({ type: "refresh", userId: "u1", exp: inSeconds(3600) });
  const options = sessionCookieOptions(refresh);
  assert.equal(options.httpOnly, true);
  assert.equal(options.sameSite, "lax");
  assert.equal(options.path, "/");
  assert.equal(options.expires?.getTime(), inSeconds(3600) * 1000);
});
