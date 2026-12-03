// Shapes returned by the areas, sports, venues and fields endpoints (kothay-khelbo-server).

export type Area = {
  id: string;
  name: string;
  slug: string;
  venueCount: number;
};
export type Sport = { id: string; name: string; slug: string };

export type VenueStatus = "PENDING" | "APPROVED" | "REJECTED";

export type Photo = { url: string; publicId: string | null };

// GET /venues (search results)
export type VenueCard = {
  id: string;
  name: string;
  address: string;
  photos: Photo[];
  minPrice: number | null;
  ratingAvg: number;
  ratingCount: number;
  openHour: number;
  closeHour: number;
  area: { name: string; slug: string };
  fieldCount: number;
  sports: string[];
};

// GET /venues/my
export type OwnerVenueCard = VenueCard & {
  status: VenueStatus;
  rejectionReason: string | null;
};

export type VenueField = {
  id: string;
  name: string;
  basePrice: number;
  peakPrice: number;
  sport: Sport;
};

// GET /venues/:id, /venues/my/:id
export type VenueDetail = {
  id: string;
  name: string;
  description: string | null;
  address: string;
  mapUrl: string | null;
  photos: Photo[];
  facilities: string[];
  rules: string | null;
  openHour: number;
  closeHour: number;
  status: VenueStatus;
  rejectionReason: string | null;
  minPrice: number | null;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  area: { id: string; name: string; slug: string };
  fields: VenueField[];
};

// GET /venues/admin
export type AdminVenue = VenueDetail & {
  owner: {
    email: string;
    profile: { name: string; phone: string | null } | null;
  };
};
