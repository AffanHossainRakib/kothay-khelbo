import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatDate,
  formatHour,
  formatHourRange,
  formatMoney,
} from "../../lib/format.ts";

test("T5: money uses the taka sign and lakh grouping", () => {
  assert.equal(formatMoney(142600), "৳1,42,600");
  assert.equal(formatMoney(1800), "৳1,800");
  assert.equal(formatMoney(0), "৳0");
  assert.equal(formatMoney(2461200), "৳24,61,200");
});

test("T6: hours are 12-hour with AM/PM, including after-midnight hours", () => {
  assert.equal(formatHour(0), "12 AM");
  assert.equal(formatHour(6), "6 AM");
  assert.equal(formatHour(12), "12 PM");
  assert.equal(formatHour(18), "6 PM");
  assert.equal(formatHour(24), "12 AM");
  assert.equal(formatHour(25), "1 AM");
  assert.equal(formatHour(29), "5 AM");
});

test("T6: hour ranges read naturally, also across midnight", () => {
  assert.equal(formatHourRange(19, 2), "7 PM to 9 PM");
  assert.equal(formatHourRange(23, 2), "11 PM to 1 AM");
  assert.equal(formatHourRange(11, 1), "11 AM to 12 PM");
});

test("T7: dates are shown in Dhaka time, not UTC", () => {
  // 18:30 UTC on Sat 21 Nov is 00:30 on Sun 22 Nov in Dhaka.
  const lateUtc = "2026-11-21T18:30:00Z";
  assert.equal(formatDate(lateUtc), "Sun, 22 Nov");
  assert.equal(formatDate(lateUtc, "long"), "Sunday, 22 November 2026");
  assert.equal(formatDate(new Date("2026-11-21T10:00:00Z")), "Sat, 21 Nov");
});

test("T4 (booking): date strip parts and clock times are in Dhaka time", async () => {
  const { formatDayParts, formatClock } = await import("../../lib/format.ts");
  assert.deepEqual(formatDayParts("2026-11-22T06:00:00Z"), {
    weekday: "Sun",
    day: "22",
  });
  assert.equal(formatClock("2026-11-22T12:04:00Z"), "6:04 PM");
});

test("T1 (stats): chart buckets and short money", async () => {
  const { formatBucket, formatMoneyShort } = await import(
    "../../lib/format.ts"
  );
  assert.equal(formatBucket("2026-11-22"), "22 Nov");
  assert.equal(formatBucket("2026-01"), "Jan");
  assert.equal(formatMoneyShort(142600), "৳1.4L");
  assert.equal(formatMoneyShort(8500), "৳8.5K");
  assert.equal(formatMoneyShort(900), "৳900");
});
