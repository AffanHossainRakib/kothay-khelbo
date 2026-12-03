import assert from "node:assert/strict";
import { test } from "node:test";
import { isRefundable } from "../../lib/booking-rules.ts";
import {
  cancelSchema,
  refundDecisionSchema,
  reviewSchema,
} from "../../lib/schemas/review.ts";

const H = 3_600_000;
// 7 PM Dhaka on 25 Nov = 13:00 UTC.
const start = Date.parse("2026-11-25T13:00:00Z");

test("T4 (cancel): same 24-hour rule as the server", () => {
  assert.equal(isRefundable("2026-11-25", 19, new Date(start - 24 * H)), true);
  assert.equal(
    isRefundable("2026-11-25", 19, new Date(start - 24 * H + 60_000)),
    false,
  );
  // Hour 25 = 1 AM on the 26th.
  const oneAm = Date.parse("2026-11-25T19:00:00Z");
  assert.equal(isRefundable("2026-11-25", 25, new Date(oneAm - 24 * H)), true);
});

test("T3 (review): 1 to 5 whole stars, comment up to 500", () => {
  const ok = (v: object) => reviewSchema.safeParse(v).success;
  assert.equal(ok({ rating: 5, comment: "" }), true);
  assert.equal(ok({ rating: 0, comment: "" }), false);
  assert.equal(ok({ rating: 3.5, comment: "" }), false);
  assert.equal(ok({ rating: 4, comment: "x".repeat(501) }), false);
  assert.equal(
    cancelSchema.safeParse({ reason: "x".repeat(201) }).success,
    false,
  );
});

test("T2 (refund): a rejection needs a note", () => {
  const ok = (v: object) => refundDecisionSchema.safeParse(v).success;
  assert.equal(ok({ status: "APPROVED", note: "" }), true);
  assert.equal(ok({ status: "REJECTED", note: "" }), false);
  assert.equal(ok({ status: "REJECTED", note: "Cancelled twice" }), true);
});
