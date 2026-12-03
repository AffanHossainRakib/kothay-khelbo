"use server";

import {
  type ActionResult,
  apiFailure,
  invalidInput,
} from "@/lib/action-result";
import { apiFetch } from "@/lib/api";
import { clientIpHeaders } from "@/lib/request-ip";
import {
  emailSchema,
  type ResetPasswordInput,
  resetPasswordSchema,
} from "@/lib/schemas/auth";

const post = async (path: string, body: unknown) =>
  apiFetch<null>(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(await clientIpHeaders()),
    },
    body: JSON.stringify(body),
  });

// The API gives the same answer whether or not the email has an account.
export async function requestReset(email: string): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await post("/auth/forgot-password", { email: parsed.data });
    return { ok: true, data: null };
  } catch (err) {
    return apiFailure(err);
  }
}

export async function resetPassword(
  email: string,
  input: ResetPasswordInput,
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await post("/auth/reset-password", {
      email,
      otp: parsed.data.otp,
      newPassword: parsed.data.newPassword,
    });
    return { ok: true, data: null };
  } catch (err) {
    return apiFailure(err);
  }
}
