// The picked hours on the venue page: one run of 1-3 consecutive hours.
export type HourRange = { start: number; hours: number } | null;

export const MAX_HOURS = 3;

// Clicking an hour: start a new pick, grow the run by one at either end (up to
// 3, or `max` for owner blocks), shrink it from an end, or start over.
export function toggleHour(
  range: HourRange,
  hour: number,
  max = MAX_HOURS,
): HourRange {
  if (!range) return { start: hour, hours: 1 };
  const end = range.start + range.hours - 1;
  if (hour === range.start && hour === end) return null;
  if (hour === range.start) return { start: hour + 1, hours: range.hours - 1 };
  if (hour === end) return { start: range.start, hours: range.hours - 1 };
  if (range.hours < max && hour === range.start - 1) {
    return { start: hour, hours: range.hours + 1 };
  }
  if (range.hours < max && hour === end + 1) {
    return { start: range.start, hours: range.hours + 1 };
  }
  return { start: hour, hours: 1 };
}

export const inRange = (range: HourRange, hour: number) =>
  Boolean(range && hour >= range.start && hour < range.start + range.hours);
