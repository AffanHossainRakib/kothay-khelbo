import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { apiFetch } from "../../lib/api.ts";
import { ApiRequestError } from "../../lib/errors.ts";

const API_URL = "http://api.test/api/v1";

afterEach(() => {
  delete process.env.API_URL;
});

// Replaces the global fetch for one test with a fake that records the URL.
const fakeFetch = (
  t: import("node:test").TestContext,
  status: number,
  body: unknown,
) => {
  const urls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    urls.push(url);
    return Response.json(body, { status });
  });
  return urls;
};

test("T11: returns data from a success reply", async (t) => {
  process.env.API_URL = API_URL;
  const urls = fakeFetch(t, 200, {
    success: true,
    statusCode: 200,
    message: "ok",
    data: { status: "ok" },
  });

  assert.deepEqual(await apiFetch("/health"), { status: "ok" });
  assert.deepEqual(urls, [`${API_URL}/health`]);
});

test("T11: an error reply throws ApiRequestError with status and field errors", async (t) => {
  process.env.API_URL = API_URL;
  const errors = [{ path: "email", message: "Invalid email" }];
  fakeFetch(t, 400, {
    success: false,
    statusCode: 400,
    message: "Validation failed",
    errors,
  });

  await assert.rejects(apiFetch("/contact"), (err: unknown) => {
    assert.ok(err instanceof ApiRequestError);
    assert.equal(err.status, 400);
    assert.equal(err.message, "Validation failed");
    assert.deepEqual(err.errors, errors);
    return true;
  });
});

test("T11: throws without calling fetch when API_URL is missing", async (t) => {
  const urls = fakeFetch(t, 200, {});

  await assert.rejects(apiFetch("/health"), {
    message: "API_URL is not set",
  });
  assert.equal(urls.length, 0);
});
