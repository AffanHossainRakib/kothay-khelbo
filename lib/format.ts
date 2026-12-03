// Every number, date and time shown in the UI goes through these helpers
// (design-guide.md → Formatting). Dhaka is UTC+6 all year, no daylight saving.

const TIME_ZONE = "Asia/Dhaka";

// en-IN groups by lakh: 142600 → "1,42,600", the way prices are written in Bangladesh.
const moneyFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function formatMoney(taka: number) {
  return `৳${moneyFormat.format(taka)}`;
}

// Slot hours run 0–29: 24–29 are the small hours after midnight that still
// belong to the evening's business date (schema.md → Business date).
export function formatHour(hour: number) {
  const h = hour % 24;
  return `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
}

// formatHourRange(19, 2) → "7 PM to 9 PM"
export function formatHourRange(startHour: number, hours: number) {
  return `${formatHour(startHour)} to ${formatHour(startHour + hours)}`;
}

const dateParts = {
  short: new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }),
  long: new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
};

// short: "Sat, 22 Nov" (lists)  ·  long: "Saturday, 22 November 2026" (confirmations)
export function formatDate(
  value: Date | string,
  style: "short" | "long" = "short",
) {
  const parts = Object.fromEntries(
    dateParts[style]
      .formatToParts(new Date(value))
      .map((p) => [p.type, p.value]),
  );
  const date = `${parts.weekday}, ${parts.day} ${parts.month}`;
  return style === "long" ? `${date} ${parts.year}` : date;
}

const dayParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
});

// For the date strip: { weekday: "Sun", day: "22" }.
export function formatDayParts(value: Date | string) {
  const parts = Object.fromEntries(
    dayParts.formatToParts(new Date(value)).map((p) => [p.type, p.value]),
  );
  return { weekday: parts.weekday ?? "", day: parts.day ?? "" };
}

// "6:04 PM" (Dhaka) for exact times such as when a hold runs out.
const clockFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});

export function formatClock(value: Date | string) {
  return clockFormat.format(new Date(value));
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Chart buckets from the stats API: "2026-11-22" → "22 Nov", "2026-11" → "Nov".
export function formatBucket(key: string) {
  const [, month, day] = key.split("-");
  const name = MONTHS[Number(month) - 1] ?? key;
  return day ? `${Number(day)} ${name}` : name;
}

// Short money for chart axes: 142600 → "৳1.4L", 8500 → "৳8.5K", 900 → "৳900".
export function formatMoneyShort(taka: number) {
  if (taka >= 100_000) return `৳${+(taka / 100_000).toFixed(1)}L`;
  if (taka >= 1_000) return `৳${+(taka / 1_000).toFixed(1)}K`;
  return `৳${taka}`;
}
