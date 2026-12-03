import type { ApiMeta } from "../types/api.ts";
import { readContract } from "./errors.ts";

async function request<T>(path: string, init?: RequestInit) {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new Error("API_URL is not set");
  }
  // Proves to the API that this is our own server, so it trusts the
  // x-client-ip header for rate limits (server-only env, never sent to browsers).
  const headers = new Headers(init?.headers);
  const secret = process.env.INTERNAL_API_SECRET;
  if (secret) headers.set("x-internal-secret", secret);
  const res = await fetch(`${baseUrl}${path}`, { ...init, headers });
  return readContract<T>(res);
}

// Server-only (API_URL is not public): Server Components and Server Actions call
// the backend through this. Returns only `data`; any failure throws an
// ApiRequestError with the backend's status, message and field errors.
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  return (await request<T>(path, init)).data;
}

// For list endpoints: `data` plus the pagination `meta`.
export async function apiFetchPage<T>(path: string, init?: RequestInit) {
  const body = await request<T[]>(path, init);
  const meta: ApiMeta = body.meta ?? {
    page: 1,
    limit: body.data.length,
    total: body.data.length,
  };
  return { data: body.data, meta };
}
