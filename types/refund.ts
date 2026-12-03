import type { BookingStatus } from "./booking";

export type RefundStatus = "PENDING" | "APPROVED" | "REJECTED";

// GET /refunds (admin)
export type Refund = {
  id: string;
  amount: number;
  status: RefundStatus;
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  booking: {
    id: string;
    status: BookingStatus;
    date: string;
    startHour: number;
    hours: number;
    cancelledAt: string | null;
    cancelReason: string | null;
    payment: { tranId: string } | null;
    player: { email: string; profile: { name: string } | null };
    field: { name: string; venue: { name: string } };
  };
};

// GET /venues/:id/reviews
export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  player: { profile: { name: string; photoUrl: string | null } | null };
  booking: { field: { name: string } };
};
