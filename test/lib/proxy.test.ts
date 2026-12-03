import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildUpstreamUrl,
  contractError,
  forwardRequestHeaders,
  pickResponseHeaders,
} from "../../lib/proxy.ts";

const API = "http://api.test/api/v1";

test("T8: builds the upstream URL with the query string", () => {
  assert.equal(
    buildUpstreamUrl(API, ["venues", "abc"], "?page=2&area=wari"),
    `${API}/venues/abc?page=2&area=wari`,
  );
  assert.equal(buildUpstreamUrl(`${API}/`, ["health"], ""), `${API}/health`);
});

test("T8: re-encodes segments so a decoded slash can't add a path level", () => {
  assert.equal(
    buildUpstreamUrl(API, ["venues", "a/b c"], ""),
    `${API}/venues/a%2Fb%20c`,
  );
});

test("T8: refuses '..', '.', empty and missing segments", () => {
  for (const segments of [["..", "admin"], ["venues", "."], ["a", ""], []]) {
    assert.throws(() => buildUpstreamUrl(API, segments, ""), /Invalid/);
  }
});

test("T8: forwards only safe headers and adds the Bearer token", () => {
  const incoming = new Headers({
    "content-type": "application/json",
    accept: "application/json",
    cookie: "accessToken=abc; theme=dark",
    host: "kothaykhelbo.itsaffan.com",
    authorization: "Bearer from-the-browser",
  });
  const out = forwardRequestHeaders(incoming, "server-token");
  assert.equal(out.get("content-type"), "application/json");
  assert.equal(out.get("accept"), "application/json");
  assert.equal(out.get("cookie"), null);
  assert.equal(out.get("host"), null);
  assert.equal(out.get("authorization"), "Bearer server-token");
});

test("T8: no token means no Authorization header", () => {
  const out = forwardRequestHeaders(new Headers({ authorization: "Bearer x" }));
  assert.equal(out.get("authorization"), null);
});

test("T8: the API's Set-Cookie never reaches the browser", () => {
  const upstream = new Headers({
    "content-type": "application/json",
    "set-cookie": "accessToken=abc; Path=/; HttpOnly",
    "retry-after": "60",
    "x-powered-by": "Express",
  });
  const out = pickResponseHeaders(upstream);
  assert.equal(out.get("content-type"), "application/json");
  assert.equal(out.get("retry-after"), "60");
  assert.equal(out.get("set-cookie"), null);
  assert.equal(out.get("x-powered-by"), null);
});

test("T8: proxy errors use the shared contract shape", async () => {
  const res = contractError(502, "Couldn't reach the server");
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), {
    success: false,
    statusCode: 502,
    message: "Couldn't reach the server",
    errors: [],
  });
});

test("T7 (venues): the search cache header reaches the browser", () => {
  const out = pickResponseHeaders(new Headers({ "x-cache": "HIT" }));
  assert.equal(out.get("x-cache"), "HIT");
});

test("T4 (hardening): the visitor's IP is forwarded only together with the secret", () => {
  const incoming = new Headers({
    "x-forwarded-for": "198.51.100.23, 10.0.0.1",
    "x-client-ip": "6.6.6.6", // set by the browser: never forwarded as is
  });
  const withSecret = forwardRequestHeaders(incoming, undefined, "s3cret");
  assert.equal(withSecret.get("x-client-ip"), "198.51.100.23");
  assert.equal(withSecret.get("x-internal-secret"), "s3cret");

  const without = forwardRequestHeaders(incoming);
  assert.equal(without.get("x-client-ip"), null);
  assert.equal(without.get("x-internal-secret"), null);
});
