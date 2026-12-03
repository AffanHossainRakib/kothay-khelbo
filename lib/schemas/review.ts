import { z } from "zod";

// Same rules as kothay-khelbo-server/src/modules/review/review.validation.ts.
export const reviewSchema = z.object({
  rating: z
    .number()
    .int("Pick 1 to 5 stars")
    .min(1, "Pick 1 to 5 stars")
    .max(5, "Pick 1 to 5 stars"),
  comment: z.string().trim().max(500, "Keep the comment under 500 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

// Same rule as the server's booking cancel body.
export const cancelSchema = z.object({
  reason: z.string().trim().max(200, "Keep the reason under 200 characters"),
});

export type CancelInput = z.infer<typeof cancelSchema>;

// Same rule as the server's refund decision: a rejection needs a note.
export const refundDecisionSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED"]),
    note: z.string().trim().max(300, "Keep the note under 300 characters"),
  })
  .refine((d) => d.status === "APPROVED" || d.note.length >= 5, {
    path: ["note"],
    message: "Tell the player why (at least 5 characters)",
  });

export type RefundDecisionInput = z.infer<typeof refundDecisionSchema>;
