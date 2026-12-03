import { z } from "zod";

// Same rule as kothay-khelbo-server/src/modules/setting/setting.validation.ts.
export const commissionSchema = z.object({
  commissionPercent: z
    .number({ error: "Enter a number" })
    .int("Use a whole number")
    .min(0, "At least 0%")
    .max(50, "At most 50%"),
});

export type CommissionInput = z.infer<typeof commissionSchema>;

// Same rule as the server's catalog validation (areas and sports).
export const catalogNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "At least 2 characters")
    .max(40, "At most 40 characters")
    .regex(/[a-z0-9]/i, "Write the name in English letters"),
});

export type CatalogNameInput = z.infer<typeof catalogNameSchema>;
