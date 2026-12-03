import assert from "node:assert/strict";
import { test } from "node:test";
import {
  catalogNameSchema,
  commissionSchema,
} from "../../../lib/schemas/settings.ts";

test("T3 (settings): commission is a whole percent from 0 to 50", () => {
  const ok = (n: number) =>
    commissionSchema.safeParse({ commissionPercent: n }).success;
  assert.equal(ok(0), true);
  assert.equal(ok(12), true);
  assert.equal(ok(50), true);
  assert.equal(ok(51), false);
  assert.equal(ok(-1), false);
  assert.equal(ok(10.5), false);
});

test("T3 (settings): area and sport names are 2 to 40 characters", () => {
  assert.equal(
    catalogNameSchema.safeParse({ name: " Uttara " }).data?.name,
    "Uttara",
  );
  assert.equal(catalogNameSchema.safeParse({ name: "A" }).success, false);
});

test("area and sport names need a letter or digit the URL can use", () => {
  assert.equal(
    catalogNameSchema.safeParse({ name: "Aftabnagar" }).success,
    true,
  );
  assert.equal(catalogNameSchema.safeParse({ name: "ধানমন্ডি" }).success, false);
});
