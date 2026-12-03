import { slotStart } from "./dhaka-date.ts";

// Same rule as the server's booking.cancel.ts: cancel 24 hours or more before
// the first hour starts and a refund request is sent; later, no refund.
export const REFUND_CUTOFF_HOURS = 24;

export function isRefundable(
  date: string,
  startHour: number,
  now = new Date(),
) {
  return (
    slotStart(date, startHour).getTime() - now.getTime() >=
    REFUND_CUTOFF_HOURS * 3_600_000
  );
}
