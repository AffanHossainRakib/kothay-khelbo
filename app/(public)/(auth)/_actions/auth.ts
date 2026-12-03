"use server";

import { redirect } from "next/navigation";
import {
  type ActionResult,
  apiFailure,
  invalidInput,
} from "@/lib/action-result";
import { apiFetch } from "@/lib/api";
import { afterLogin } from "@/lib/auth/routes";
import { setSessionCookies } from "@/lib/auth/session";
import { clientIpHeaders } from "@/lib/request-ip";
import { type LoginInput, loginSchema, otpSchema } from "@/lib/schemas/auth";
import type { AuthResult } from "@/types/user";

// Login-type actions shared by /login and /register. On success they store the
// tokens in this app's httpOnly cookies and redirect (by role, or to `next`);
// on failure they return the API's message for a toast.

const post = async (path: string, body: unknown) =>
  apiFetch<AuthResult>(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(await clientIpHeaders()),
    },
    body: JSON.stringify(body),
  });

async function startSession(
  call: Promise<AuthResult>,
  next?: string | null,
): Promise<ActionResult> {
  let result: AuthResult;
  try {
    result = await call;
  } catch (err) {
    return apiFailure(err);
  }
  await setSessionCookies(result);
  // Outside the try: redirect() works by throwing.
  redirect(afterLogin(result.user, next));
}

export async function login(input: LoginInput, next?: string | null) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  return startSession(post("/auth/login", parsed.data), next);
}

// Players only: the API answers 403 for owner and admin emails.
export async function googleLogin(
  idToken: string,
  next?: string | null,
): Promise<ActionResult> {
  if (!idToken) {
    return { ok: false, message: "Google sign-in failed", fieldErrors: [] };
  }
  return startSession(post("/auth/google", { idToken }), next);
}

// Step 2 of sign-up: the code proves the email, the API creates the player.
export async function verifyEmail(
  email: string,
  otp: string,
  next?: string | null,
) {
  const parsed = otpSchema.safeParse(otp);
  if (!parsed.success) return invalidInput(parsed.error);
  return startSession(post("/auth/verify-email", { email, otp }), next);
}
