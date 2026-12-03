import { z } from "zod";

// Same rules as kothay-khelbo-server/src/modules/auth/auth.validation.ts and
// user.validation.ts. Keep them in step (ROADMAP shared decision 3).
// Confirm-password fields exist only here: the API never sees them.

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email"));

// bcrypt ignores everything after 72 bytes, so the API caps it there.
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/\d/, "Password must contain a digit");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^01[3-9]\d{8}$/, "Enter an 11-digit number like 01712345678");

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(60, "Name must be at most 60 characters");

export const otpSchema = z.string().regex(/^\d{6}$/, "Enter the 6-digit code");

const mustMatch = {
  path: ["confirmPassword"],
  message: "Passwords don't match",
};

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

export const otpFormSchema = z.object({ otp: otpSchema });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    otp: otpSchema,
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, mustMatch);

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    path: ["newPassword"],
    message: "New password must be different from the current one",
  })
  .refine((d) => d.newPassword === d.confirmPassword, mustMatch);

export const setPasswordSchema = z
  .object({ newPassword: passwordSchema, confirmPassword: z.string() })
  .refine((d) => d.newPassword === d.confirmPassword, mustMatch);

// Phone may stay empty (Google sign-ups have none); if filled it must be valid.
export const profileSchema = z.object({
  name: nameSchema,
  phone: z.union([z.literal(""), phoneSchema]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpFormInput = z.infer<typeof otpFormSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type SetPasswordInput = z.infer<typeof setPasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;

// Photo rules match the API's Multer limits (lib/multer.ts on the server).
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_BYTES = 1024 * 1024;

export function photoProblem(file: { type: string; size: number }) {
  if (!PHOTO_TYPES.includes(file.type)) {
    return "Choose a JPG, PNG or WebP image";
  }
  if (file.size > PHOTO_MAX_BYTES) return "Photo must be 1 MB or smaller";
  return null;
}

// POST /users/admins (same rules as the API's userValidation.createAdmin).
export const createAdminSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema.or(z.literal("")),
});

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
