import { z } from "zod";

// Same rules as kothay-khelbo-server/src/modules/booking/booking.validation.ts.

export const businessDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the date format YYYY-MM-DD")
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
  }, "Invalid date");

export const bookingCreateSchema = z.object({
  fieldId: z.uuid("Choose a field"),
  date: businessDateSchema,
  startHour: z.number().int().min(0).max(29),
  hours: z
    .number()
    .int()
    .min(1, "Book at least 1 hour")
    .max(3, "Book at most 3 hours in a row"),
});

export const blockCreateSchema = z.object({
  date: businessDateSchema,
  startHour: z.number().int().min(0).max(29),
  hours: z.number().int().min(1).max(24),
  reason: z.enum(["MAINTENANCE", "OFFLINE_BOOKING"]),
  note: z.string().trim().max(100, "At most 100 characters"),
});

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;
export type BlockCreateInput = z.infer<typeof blockCreateSchema>;
