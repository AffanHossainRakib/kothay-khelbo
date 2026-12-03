// Business dates are "YYYY-MM-DD" in Dhaka time (UTC+6, no daylight saving),
// the same strings the API takes. Same rules as the server's utils/dhakaTime.ts.

const OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function todayInDhaka(now = new Date()) {
  return new Date(now.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

// The next `count` business dates starting today: the slot picker's date strip.
export function nextDays(count: number, now = new Date()) {
  const today = todayInDhaka(now);
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}

// When the hour starts, as a real moment (hours 24-29 are after midnight).
export function slotStart(date: string, hour: number) {
  return new Date(
    Date.parse(`${date}T00:00:00Z`) - OFFSET_MS + hour * 3_600_000,
  );
}

// A business date shown with formatDate needs a time inside that Dhaka day.
export function dateAtNoon(date: string) {
  return `${date}T06:00:00Z`;
}
