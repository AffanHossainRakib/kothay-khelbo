import type { NextRequest } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  buildUpstreamUrl,
  contractError,
  forwardRequestHeaders,
  pickResponseHeaders,
} from "@/lib/proxy";

// Same-origin proxy (BFF): the browser calls /api/<path>, this forwards to
// `${API_URL}/<path>` with the access token from the web app's httpOnly cookie.
// The browser never sees the token or the API's address. Auth, roles and
// validation are still enforced by the API itself.
// It also forwards the visitor's IP (with the shared secret) for rate limits.
async function proxy(
  request: NextRequest,
  ctx: RouteContext<"/api/[...path]">,
) {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) return contractError(500, "API_URL is not set");

  const { path } = await ctx.params;
  let url: string;
  try {
    url = buildUpstreamUrl(apiUrl, path, request.nextUrl.search);
  } catch {
    return contractError(400, "Invalid API path");
  }

  const token = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  try {
    const upstream = await fetch(url, {
      method: request.method,
      headers: forwardRequestHeaders(
        request.headers,
        token,
        process.env.INTERNAL_API_SECRET,
      ),
      // Stream the body as-is, so JSON and multipart uploads (with their boundary) both pass through.
      body: hasBody ? request.body : undefined,
      // Required by Node's fetch when the body is a stream.
      duplex: "half",
      cache: "no-store",
      redirect: "manual",
    } as RequestInit);

    return new Response(upstream.body, {
      status: upstream.status,
      headers: pickResponseHeaders(upstream.headers),
    });
  } catch {
    return contractError(
      502,
      "Couldn't reach the server. Try again in a moment.",
    );
  }
}

export {
  proxy as DELETE,
  proxy as GET,
  proxy as PATCH,
  proxy as POST,
  proxy as PUT,
};
