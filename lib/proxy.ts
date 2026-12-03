// Pure helpers for the /api proxy route (app/api/[...path]/route.ts).
// Kept separate so they can be unit tested without Next.js.

// The web app's own httpOnly cookie that holds the access token.
export { ACCESS_TOKEN_COOKIE } from "./auth/token.ts";

// Only these request headers reach the API. Cookies, host and the browser's own
// Authorization are dropped: the token comes from the web app's cookie only.
const FORWARD_REQUEST_HEADERS = ["content-type", "accept", "accept-language"];

// Only these response headers reach the browser. Set-Cookie is dropped on purpose:
// the API's cookies would land on this domain and clash with the web app's own.
const FORWARD_RESPONSE_HEADERS = [
  "content-type",
  "retry-after",
  "ratelimit",
  "ratelimit-policy",
  "ratelimit-limit",
  "ratelimit-remaining",
  "ratelimit-reset",
  // HIT or MISS from the API's Redis search cache, visible in the Network tab.
  "x-cache",
];

// "/api/venues/abc?page=2" → `${API_URL}/venues/abc?page=2`. Each segment is
// re-encoded and "." / ".." / empty segments are refused, so a request can't
// climb out of the API's /api/v1 base path.
export function buildUpstreamUrl(
  apiUrl: string,
  segments: string[],
  search: string,
) {
  if (
    segments.length === 0 ||
    segments.some((s) => s === "" || s === "." || s === "..")
  ) {
    throw new Error("Invalid API path");
  }
  const base = apiUrl.replace(/\/+$/, "");
  return `${base}/${segments.map(encodeURIComponent).join("/")}${search}`;
}

// The visitor's IP as the platform saw it (first x-forwarded-for entry).
export function visitorIp(incoming: Headers) {
  return (
    incoming.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    incoming.get("x-real-ip") ||
    ""
  );
}

// x-client-ip + x-internal-secret let the API rate-limit each visitor
// separately; the browser's own x-client-ip (if any) is never forwarded.
export function forwardRequestHeaders(
  incoming: Headers,
  token?: string,
  secret?: string,
) {
  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = incoming.get(name);
    if (value) headers.set(name, value);
  }
  if (token) headers.set("authorization", `Bearer ${token}`);
  const ip = visitorIp(incoming);
  if (secret) headers.set("x-internal-secret", secret);
  if (secret && ip) headers.set("x-client-ip", ip);
  return headers;
}

export function pickResponseHeaders(upstream: Headers) {
  const headers = new Headers();
  for (const name of FORWARD_RESPONSE_HEADERS) {
    const value = upstream.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}

// An error in the shared contract shape, for failures that happen in the proxy itself.
export function contractError(statusCode: number, message: string) {
  return Response.json(
    { success: false, statusCode, message, errors: [] },
    { status: statusCode },
  );
}
