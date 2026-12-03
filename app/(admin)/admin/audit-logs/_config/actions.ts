// Every AuditAction the API writes, with the text the admin sees.
export const AUDIT_ACTIONS: Record<string, string> = {
  OWNER_APPROVED: "Owner approved",
  OWNER_REJECTED: "Owner rejected",
  VENUE_APPROVED: "Venue approved",
  VENUE_REJECTED: "Venue rejected",
  ADMIN_CREATED: "Admin created",
  USER_SUSPENDED: "User suspended",
  USER_ACTIVATED: "User activated",
  ROLE_CHANGED: "Role changed",
  BOOKING_CANCELLED: "Booking cancelled",
  REFUND_APPROVED: "Refund approved",
  REFUND_REJECTED: "Refund rejected",
  COMMISSION_CHANGED: "Commission changed",
};

// A short, readable line from the row's meta, e.g. "from 10 to 12".
export function describeMeta(meta: Record<string, unknown> | null) {
  if (!meta) return "";
  const parts: string[] = [];
  if (meta.email) parts.push(String(meta.email));
  if (meta.from !== undefined && meta.to !== undefined)
    parts.push(`${meta.from} → ${meta.to}`);
  if (meta.reason) parts.push(`“${meta.reason}”`);
  if (meta.note) parts.push(`“${meta.note}”`);
  if (meta.refundRequested !== undefined)
    parts.push(meta.refundRequested ? "refund requested" : "no refund");
  return parts.join(" · ");
}
