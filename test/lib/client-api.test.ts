import assert from "node:assert/strict";
import { test } from "node:test";
import { clientFetch } from "../../lib/client-api.ts";
import { ApiRequestError } from "../../lib/errors.ts";

type Ctx = import("node:test").TestContext;

const fakeFetch = (t: Ctx, respond: () => Response | Promise<Response>) => {
  const urls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    urls.push(url);
    return respond();
  });
  return urls;
};

test("T9: calls the app's own /api proxy and returns data with meta", async (t) => {
  const meta = { page: 2, limit: 10, total: 31 };
  const urls = fakeFetch(t, () =>
    Response.json({
      success: true,
      statusCode: 200,
      message: "ok",
      data: [{ id: "v1" }],
      meta,
    }),
  );

  const result = await clientFetch("/venues?page=2");
  assert.deepEqual(urls, ["/api/venues?page=2"]);
  assert.deepEqual(result, { data: [{ id: "v1" }], meta });
});

test("T9: an error reply throws ApiRequestError with status and field errors", async (t) => {
  const errors = [{ path: "email", message: "Invalid email" }];
  fakeFetch(t, () =>
    Response.json(
      { success: false, statusCode: 400, message: "Validation failed", errors },
      { status: 400 },
    ),
  );

  await assert.rejects(clientFetch("/contact"), (err: unknown) => {
    assert.ok(err instanceof ApiRequestError);
    assert.equal(err.status, 400);
    assert.equal(err.message, "Validation failed");
    assert.deepEqual(err.errors, errors);
    return true;
  });
});

test("T9: an HTML error page becomes a readable ApiRequestError", async (t) => {
  fakeFetch(t, () => new Response("<html>Bad gateway</html>", { status: 502 }));
  await assert.rejects(clientFetch("/venues"), {
    name: "ApiRequestError",
    status: 502,
  });
});

test("T9: a network failure becomes a 502 ApiRequestError", async (t) => {
  fakeFetch(t, () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(clientFetch("/venues"), {
    name: "ApiRequestError",
    status: 502,
  });
});
