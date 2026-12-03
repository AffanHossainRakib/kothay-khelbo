import type { VenueStatus } from "./venue";

// GET /owner-applications (admin review queue)
export type OwnerApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  tradeLicenseNumber: string;
  tradeLicenseUrl: string;
  venueName: string;
  venueDescription: string | null;
  address: string;
  mapUrl: string | null;
  rules: string | null;
  venuePhotos: { url: string; publicId: string | null }[];
  facilities: string[];
  openHour: number;
  closeHour: number;
  fields: {
    name: string;
    sportId: string;
    sportName: string;
    basePrice: number;
    peakPrice: number;
  }[];
  status: VenueStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  venueId: string | null;
  createdAt: string;
  area: { id: string; name: string };
};
