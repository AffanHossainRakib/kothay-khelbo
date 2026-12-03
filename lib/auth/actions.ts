"use server";

import { redirect } from "next/navigation";
import {
  type ActionResult,
  apiFailure,
  invalidInput,
} from "@/lib/action-result";
import {
  type ChangePasswordInput,
  changePasswordSchema,
  type SetPasswordInput,
  setPasswordSchema,
} from "@/lib/schemas/auth";
import type { AuthResult } from "@/types/user";
import { HOME_FOR } from "./routes";
import { authFetch, clearSessionCookies, setSessionCookies } from "./session";

// Shared by the header menu, the forced change page and the profile page.

// Tokens are stateless, so logging out = forgetting them on this site.
export async function logout() {
  await clearSessionCookies();
  redirect("/");
}

// Every older token dies on the API, so the new pair replaces the cookies.
export async function changePassword(
  input: ChangePasswordInput,
): Promise<ActionResult<{ home: string }>> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  const { currentPassword, newPassword } = parsed.data;

  try {
    const result = await authFetch<AuthResult>("/auth/change-password", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    await setSessionCookies(result);
    return { ok: true, data: { home: HOME_FOR[result.user.role] } };
  } catch (err) {
    return apiFailure(err);
  }
}

// Google-only players: adds a password so email login works too.
export async function setPassword(
  input: SetPasswordInput,
): Promise<ActionResult> {
  const parsed = setPasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await authFetch<null>("/auth/set-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ newPassword: parsed.data.newPassword }),
    });
    return { ok: true, data: null };
  } catch (err) {
    return apiFailure(err);
  }
}
