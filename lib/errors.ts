import type { ApiError, ApiFieldError, ApiSuccess } from "../types/api.ts";

// Thrown by apiFetch (server) and clientFetch (browser) for any failed call.
// Keeps the HTTP status and the per-field errors so forms can show them inline.
export class ApiRequestError extends Error {
  status: number;
  errors: ApiFieldError[];

  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.errors = errors;
  }
}

// Parses a fetch Response into the contract shape. A non-JSON or malformed body
// (an HTML error page, a proxy timeout) becomes a readable error instead of a crash.
export async function readContract<T>(res: Response) {
  const body = (await res.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiError
    | null;

  if (!body || typeof body.success !== "boolean") {
    throw new ApiRequestError(
      res.ok ? 502 : res.status,
      "The server sent an unexpected response. Please try again.",
    );
  }
  if (!body.success) {
    throw new ApiRequestError(res.status, body.message, body.errors ?? []);
  }
  return body;
}
