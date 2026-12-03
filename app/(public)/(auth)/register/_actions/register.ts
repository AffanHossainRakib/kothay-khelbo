"use server";

import {
  type ActionResult,
  apiFailure,
  invalidInput,
} from "@/lib/action-result";
import { apiFetch } from "@/lib/api";
import { clientIpHeaders } from "@/lib/request-ip";
import { type RegisterInput, registerSchema } from "@/lib/schemas/auth";

// Step 1 of sign-up, and also "resend code": the API keeps the details for
// 10 minutes and emails a code (at most one per minute).
export async function startRegister(
  input: RegisterInput,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await apiFetch<null>("/auth/register", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(await clientIpHeaders()),
      },
      body: JSON.stringify(parsed.data),
    });
    return { ok: true, data: null };
  } catch (err) {
    return apiFailure(err);
  }
}
