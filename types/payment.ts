import type { BookingStatus } from "./booking";

// Shapes returned by the payments endpoints (kothay-khelbo-server).

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export type Payment = {
  id: string;
  tranId: string;
  amount: number;
  commissionPercent: number;
  commission: number;
  ownerEarning: number;
  status: PaymentStatus;
  cardType: string | null;
  paidAt: string | null;
  createdAt: string;
  booking: {
    id: string;
    status: BookingStatus;
    date: string; // business date, YYYY-MM-DD
    startHour: number;
    hours: number;
    expiresAt: string;
    field: {
      name: string;
      sport: { name: string };
      venue: { id: string; name: string; area: { name: string } };
    };
  };
};

// GET /payments (admin) adds who paid.
export type AdminPayment = Payment & {
  booking: Payment["booking"] & {
    player: { email: string; profile: { name: string } | null };
  };
};

// POST /payments/initiate
export type PaymentSession = { tranId: string; gatewayUrl: string };
