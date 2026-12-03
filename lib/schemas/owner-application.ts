import { z } from "zod";
import { emailSchema, nameSchema, otpSchema, phoneSchema } from "./auth.ts";

// Same rules as kothay-khelbo-server/src/modules/ownerApplication/ownerApplication.validation.ts.

export const applicantEmailSchema = z.object({ email: emailSchema });
export const applicantOtpSchema = z.object({ otp: otpSchema });

export const ownerDetailsSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  tradeLicenseNumber: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9/-]{4,40}$/,
      "Enter the licence number as printed (letters, digits, / or -)",
    ),
});

export type ApplicantEmailInput = z.infer<typeof applicantEmailSchema>;
export type OwnerDetailsInput = z.infer<typeof ownerDetailsSchema>;
