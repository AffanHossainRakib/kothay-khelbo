import type { ZodError } from "zod";
import type { ApiFieldError } from "@/types/api";
import { ApiRequestError } from "./errors";

// What auth Server Actions return for expected failures (bad input, API errors),
// so forms can show field errors inline and the message in a toast.
export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors: ApiFieldError[] };

export function invalidInput(error: ZodError): ActionResult<never> {
  return {
    ok: false,
    message: "Check the highlighted fields.",
    fieldErrors: error.issues.map((i) => ({
      path: i.path.join("."),
      message: i.message,
    })),
  };
}

// Turns a failed API call into a result. Anything else (a bug, a redirect) is rethrown.
export function apiFailure(err: unknown): ActionResult<never> {
  if (err instanceof ApiRequestError) {
    return { ok: false, message: err.message, fieldErrors: err.errors };
  }
  throw err;
}
