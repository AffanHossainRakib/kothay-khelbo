import type { RefundStatus } from "./refund";
import type { Photo } from "./venue";

// Shapes returned by the slots, blocks and bookings endpoints (kothay-khelbo-server).

export type SlotStatus = "free" | "held" | "booked" | "blocked" | "past";

export type Slot = {
  hour: number;
  isPeak: boolean;
  price: number;
  status: SlotStatus;
};

// GET /fields/:id/slots?date=
export type FieldSlots = {
  fieldId: string;
  date: string;
  openHour: number;
  closeHour: number;
  slots: Slot[];
};

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW"
  | "EXPIRED";

export type Booking = {
  id: string;
  date: string; // business date, YYYY-MM-DD (Dhaka)
  startHour: number;
  hours: number;
  amount: number;
  priceBreakdown: { hour: number; price: number; isPeak: boolean }[];
  status: BookingStatus;
  expiresAt: string;
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  // Set when a cancellation (or a late payment) asked for the money back.
  refund: { status: RefundStatus; amount: number } | null;
  review: { id: string; rating: number } | null;
  field: {
    id: string;
    name: string;
    sport: { name: string };
    venue: {
      id: string;
      name: string;
      address: string;
      photos: Photo[];
      area: { name: string };
    };
  };
};

// GET /bookings/owner adds who booked.
export type OwnerBooking = Booking & {
  player: {
    email: string;
    profile: { name: string; phone: string | null } | null;
  };
};

export type SlotBlock = {
  id: string;
  fieldId: string;
  date: string;
  startHour: number;
  hours: number;
  reason: "MAINTENANCE" | "OFFLINE_BOOKING";
  note: string | null;
  createdAt: string;
};
