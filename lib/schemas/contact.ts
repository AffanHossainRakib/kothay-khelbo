import { z } from "zod";

// Same rules as kothay-khelbo-server/src/modules/contact/contact.validation.ts.
// Keep the two in step (ROADMAP shared decision 3).

export const CONTACT_TOPICS = [
  "BOOKING",
  "REFUND",
  "LISTING",
  "OTHER",
] as const;

export const CONTACT_TOPIC_LABELS: Record<
  (typeof CONTACT_TOPICS)[number],
  string
> = {
  BOOKING: "A booking",
  REFUND: "A refund",
  LISTING: "Listing my venue",
  OTHER: "Something else",
};

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  topic: z.enum(CONTACT_TOPICS, "Choose a topic"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be at most 2000 characters"),
});

export type ContactInput = z.infer<typeof contactSchema>;
