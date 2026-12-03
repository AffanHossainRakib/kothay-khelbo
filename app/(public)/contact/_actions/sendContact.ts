"use server";

import { apiFetch } from "@/lib/api";
import { ApiRequestError } from "@/lib/errors";
import { clientIpHeaders } from "@/lib/request-ip";
import { type ContactInput, contactSchema } from "@/lib/schemas/contact";
import type { ApiFieldError } from "@/types/api";

export type SendContactResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors: ApiFieldError[] };

// Expected failures (bad input, API errors) come back as a result instead of
// throwing, so the form can show them inline and in a toast.
export async function sendContact(
  input: ContactInput,
): Promise<SendContactResult> {
  // Never trust the browser: validate again on the server.
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    };
  }

  try {
    await apiFetch<null>("/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(await clientIpHeaders()),
      },
      body: JSON.stringify(parsed.data),
    });
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiRequestError) {
      return { ok: false, message: err.message, fieldErrors: err.errors };
    }
    return {
      ok: false,
      message: "Couldn't send your message. Try again in a moment.",
      fieldErrors: [],
    };
  }
}
