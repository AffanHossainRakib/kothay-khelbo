import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  nextDays,
  slotStart,
  todayInDhaka,
} from "../../lib/dhaka-date.ts";
import { bookingCreateSchema } from "../../lib/schemas/booking.ts";
import { inRange, toggleHour } from "../../lib/slot-selection.ts";

test("T4 (booking): Dhaka dates match the API's", () => {
  assert.equal(todayInDhaka(new Date("2026-11-22T17:59:00Z")), "2026-11-22");
  assert.equal(todayInDhaka(new Date("2026-11-22T18:00:00Z")), "2026-11-23");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.deepEqual(nextDays(3, new Date("2026-11-22T10:00:00Z")), [
    "2026-11-22",
    "2026-11-23",
    "2026-11-24",
  ]);
  assert.equal(
    slotStart("2026-12-05", 25).toISOString(),
    "2026-12-05T19:00:00.000Z",
  );
});

test("T4 (booking): picking hours grows, shrinks and restarts a run of up to 3", () => {
  let r = toggleHour(null, 19);
  assert.deepEqual(r, { start: 19, hours: 1 });
  r = toggleHour(r, 20);
  assert.deepEqual(r, { start: 19, hours: 2 });
  r = toggleHour(r, 18);
  assert.deepEqual(r, { start: 18, hours: 3 });
  assert.deepEqual(toggleHour(r, 21), { start: 21, hours: 1 }); // a 4th hour starts over
  assert.deepEqual(toggleHour(r, 18), { start: 19, hours: 2 }); // shrink from the start
  assert.deepEqual(toggleHour(r, 19), { start: 19, hours: 1 }); // middle: start over
  assert.equal(toggleHour({ start: 19, hours: 1 }, 19), null); // unpick
  assert.deepEqual(toggleHour({ start: 19, hours: 1 }, 23), {
    start: 23,
    hours: 1,
  });
  assert.equal(inRange({ start: 19, hours: 2 }, 20), true);
  assert.equal(inRange({ start: 19, hours: 2 }, 21), false);
});

test("T4 (booking): the booking schema matches the API (1-3 hours, real dates)", () => {
  const base = {
    fieldId: "f0000000-0000-4000-8000-000000000101",
    date: "2026-12-05",
    startHour: 19,
    hours: 2,
  };
  assert.equal(bookingCreateSchema.safeParse(base).success, true);
  assert.equal(
    bookingCreateSchema.safeParse({ ...base, hours: 4 }).success,
    false,
  );
  assert.equal(
    bookingCreateSchema.safeParse({ ...base, date: "2026-02-30" }).success,
    false,
  );
});
