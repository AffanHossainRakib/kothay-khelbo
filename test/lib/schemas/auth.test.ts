import assert from "node:assert/strict";
import { test } from "node:test";
import type { z } from "zod";
import {
  changePasswordSchema,
  loginSchema,
  photoProblem,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
  setPasswordSchema,
} from "../../../lib/schemas/auth.ts";

// The distinct paths of every failing field, e.g. ["password"].
const paths = (schema: z.ZodType, data: unknown) => {
  const result = schema.safeParse(data);
  return result.success
    ? []
    : [...new Set(result.error.issues.map((i) => i.path.join(".")))];
};

const valid = {
  name: "Rafi Hasan",
  email: " Rafi@Example.com ",
  phone: "01712345678",
  password: "khelbo123",
};

test("T8 (account): register uses the server's rules", () => {
  assert.equal(registerSchema.parse(valid).email, "rafi@example.com");
  const bad = (field: object) => paths(registerSchema, { ...valid, ...field });
  assert.deepEqual(bad({ phone: "0171234567" }), ["phone"]);
  assert.deepEqual(bad({ phone: "02712345678" }), ["phone"]);
  assert.deepEqual(bad({ password: "short1" }), ["password"]);
  assert.deepEqual(bad({ password: "nodigitshere" }), ["password"]);
  assert.deepEqual(bad({ password: "12345678" }), ["password"]);
  assert.deepEqual(bad({ name: "R" }), ["name"]);
});

test("T8 (account): login only needs something in the password", () => {
  assert.deepEqual(paths(loginSchema, { email: "a@b.com", password: "x" }), []);
  assert.deepEqual(paths(loginSchema, { email: "a@b.com", password: "" }), [
    "password",
  ]);
});

test("T8 (account): confirm password must match", () => {
  const reset = {
    otp: "123456",
    newPassword: "khelbo123",
    confirmPassword: "khelbo123",
  };
  assert.deepEqual(paths(resetPasswordSchema, reset), []);
  assert.deepEqual(
    paths(resetPasswordSchema, { ...reset, confirmPassword: "khelbo124" }),
    ["confirmPassword"],
  );
  assert.deepEqual(paths(resetPasswordSchema, { ...reset, otp: "12a456" }), [
    "otp",
  ]);
  assert.deepEqual(
    paths(setPasswordSchema, {
      newPassword: "khelbo123",
      confirmPassword: "x",
    }),
    ["confirmPassword"],
  );
});

test("T8 (account): the new password must differ from the current one", () => {
  const same = {
    currentPassword: "khelbo123",
    newPassword: "khelbo123",
    confirmPassword: "khelbo123",
  };
  assert.deepEqual(paths(changePasswordSchema, same), ["newPassword"]);
  assert.deepEqual(
    paths(changePasswordSchema, { ...same, currentPassword: "Temp@0001" }),
    [],
  );
});

test("T8 (account): profile phone may be empty but not wrong", () => {
  assert.deepEqual(paths(profileSchema, { name: "Rafi", phone: "" }), []);
  assert.deepEqual(paths(profileSchema, { name: "Rafi", phone: "123" }), [
    "phone",
  ]);
});

test("T8 (account): photo type and size match the API limits", () => {
  assert.equal(photoProblem({ type: "image/png", size: 500_000 }), null);
  assert.match(
    photoProblem({ type: "image/gif", size: 10 }) ?? "",
    /JPG, PNG or WebP/,
  );
  assert.match(
    photoProblem({ type: "image/jpeg", size: 1024 * 1024 + 1 }) ?? "",
    /1 MB/,
  );
});

test("T10 (owner): create-admin form follows the API's rules; phone optional", async () => {
  const { createAdminSchema } = await import("../../../lib/schemas/auth.ts");
  assert.equal(
    createAdminSchema.safeParse({
      name: "Nabila Rahman",
      email: "n@x.com",
      phone: "",
    }).success,
    true,
  );
  assert.equal(
    createAdminSchema.safeParse({
      name: "Nabila Rahman",
      email: "n@x.com",
      phone: "123",
    }).success,
    false,
  );
  assert.equal(
    createAdminSchema.safeParse({ name: "N", email: "bad", phone: "" }).success,
    false,
  );
});
