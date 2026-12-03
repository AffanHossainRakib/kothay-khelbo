import type { BookingStatus } from "./booking";

// Shapes returned by GET /stats/admin and GET /stats/owner.

export type StatsRange = "7d" | "30d" | "12m";

export type AdminStats = {
  range: StatsRange;
  unit: "day" | "month";
  totals: {
    bookings: number;
    revenue: number;
    commission: number;
    previousBookings: number;
    previousRevenue: number;
    liveVenues: number;
  };
  // key: "2026-11-22" (day) or "2026-11" (month)
  series: {
    key: string;
    bookings: number;
    revenue: number;
    commission: number;
  }[];
  perArea: { area: string; bookings: number }[];
  topVenues: { id: string; name: string; bookings: number; revenue: number }[];
  waiting: {
    pendingApplications: number;
    pendingVenues: number;
    pendingRefunds: number;
  };
};

export type MonthEarnings = {
  key: string; // "2026-11"
  bookings: number;
  gross: number;
  commission: number;
  net: number;
};

export type OwnerStats = {
  year: number;
  totals: { bookings: number; gross: number; commission: number; net: number };
  byMonth: MonthEarnings[];
  thisMonth: MonthEarnings | null;
  today: {
    date: string;
    schedule: {
      id: string;
      startHour: number;
      hours: number;
      status: BookingStatus;
      amount: number;
      field: { name: string; venue: { name: string } };
      player: { profile: { name: string; phone: string | null } | null };
    }[];
  };
  attention: { toMark: number; pendingVenues: number; liveVenues: number };
};

export type AuditLog = {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  meta: Record<string, unknown> | null;
  createdAt: string;
  actor: {
    id: string;
    email: string;
    role: string;
    profile: { name: string } | null;
  };
};
