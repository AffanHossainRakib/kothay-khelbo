import { z } from "zod";

// Same rules as kothay-khelbo-server/src/modules/venue/venue.validation.ts and
// field/field.validation.ts. Keep them in step (ROADMAP shared decision 3).

export const FACILITIES = [
  "Floodlights",
  "Parking",
  "Washroom",
  "Changing room",
  "Drinking water",
  "Seating",
  "Cafeteria",
  "First aid",
] as const;

const price = z
  .number({ message: "Enter a price in taka" })
  .int("Whole taka only")
  .min(100, "At least ৳100")
  .max(50_000, "At most ৳50,000");

export const fieldSchema = z
  .object({
    name: z.string().trim().min(1, "Name the field").max(40),
    sportId: z.uuid("Choose a sport"),
    basePrice: price,
    peakPrice: price,
  })
  .refine((f) => f.peakPrice >= f.basePrice, {
    path: ["peakPrice"],
    message: "Must be at least the regular price",
  });

export type FieldInput = z.infer<typeof fieldSchema>;

// Wizard step 1
export const basicsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(80, "At most 80 characters"),
  description: z.string().trim().max(1000, "At most 1000 characters"),
  facilities: z.array(z.enum(FACILITIES)),
  rules: z.string().trim().max(1000, "At most 1000 characters"),
});

// Wizard step 2. Hours repeat daily; closing may pass midnight (26 = 2 AM).
export const locationSchema = z
  .object({
    areaId: z.uuid("Choose an area"),
    address: z
      .string()
      .trim()
      .min(5, "Enter the street address")
      .max(200, "At most 200 characters"),
    mapUrl: z
      .url({
        protocol: /^https?$/,
        message: "Enter a full link starting with https://",
      })
      .or(z.literal("")),
    openHour: z.number().int().min(0).max(23),
    closeHour: z.number().int().min(1).max(30),
  })
  .refine((v) => v.closeHour > v.openHour && v.closeHour - v.openHour <= 24, {
    path: ["closeHour"],
    message: "Closing must be after opening, at most 24 hours later",
  });

// Wizard step 3
export const fieldsStepSchema = z.object({
  fields: z
    .array(fieldSchema)
    .min(1, "Add at least one field")
    .max(10, "At most 10 fields"),
});

export type BasicsInput = z.infer<typeof basicsSchema>;
export type LocationInput = z.infer<typeof locationSchema>;
export type FieldsStepInput = z.infer<typeof fieldsStepSchema>;

// The Details tab edits basics + location in one form.
export const venueDetailsSchema = basicsSchema.and(locationSchema);
export type VenueDetailsInput = z.infer<typeof venueDetailsSchema>;

// Optional text: send "" as "not given" on create (the API stores nothing).
export function venueCreatePayload(
  v: BasicsInput & LocationInput & FieldsStepInput,
) {
  return {
    ...v,
    description: v.description || undefined,
    rules: v.rules || undefined,
    mapUrl: v.mapUrl || undefined,
  };
}

export const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Say what the owner must fix (at least 5 characters)")
    .max(300, "At most 300 characters"),
});

export const MAX_PHOTOS = 3;

// ---- Search URL (/venues?area=rampura,wari&sport=football&sortBy=price&page=2)

export const SORT_OPTIONS = {
  rating: "Top rated",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest",
} as const;
export type SortOption = keyof typeof SORT_OPTIONS;

export type VenueSearch = {
  area: string[];
  sport: string[];
  minPrice?: number;
  maxPrice?: number;
  // Only venues with a free hour on this business date (YYYY-MM-DD).
  date?: string;
  searchTerm: string;
  sort: SortOption;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
const list = (v: string | string[] | undefined) =>
  one(v)
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[a-z0-9-]+$/.test(s));
const money = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return one(v) !== "" && Number.isInteger(n) && n >= 0 && n <= 100_000
    ? n
    : undefined;
};

// Reads the page's searchParams. Anything malformed is dropped instead of
// failing the page, so a hand-edited or old link still shows results.
export function parseVenueSearch(params: Params): VenueSearch {
  const sortBy = one(params.sortBy);
  const sortOrder = one(params.sortOrder);
  const sort: SortOption =
    sortBy === "price"
      ? sortOrder === "desc"
        ? "price-desc"
        : "price-asc"
      : sortBy === "newest"
        ? "newest"
        : "rating";
  let minPrice = money(params.minPrice);
  let maxPrice = money(params.maxPrice);
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  const page = Number(one(params.page));
  const date = one(params.date);
  return {
    area: list(params.area),
    sport: list(params.sport),
    minPrice,
    maxPrice,
    ...(/^\d{4}-\d{2}-\d{2}$/.test(date) && { date }),
    searchTerm: one(params.searchTerm).slice(0, 80),
    sort,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

// The same names the API takes; defaults are left out to keep links short.
export function venueSearchQuery(s: Partial<VenueSearch>) {
  const q = new URLSearchParams();
  if (s.searchTerm) q.set("searchTerm", s.searchTerm);
  if (s.area?.length) q.set("area", s.area.join(","));
  if (s.sport?.length) q.set("sport", s.sport.join(","));
  if (s.minPrice !== undefined) q.set("minPrice", String(s.minPrice));
  if (s.maxPrice !== undefined) q.set("maxPrice", String(s.maxPrice));
  if (s.date) q.set("date", s.date);
  if (s.sort === "price-asc" || s.sort === "price-desc") {
    q.set("sortBy", "price");
    q.set("sortOrder", s.sort === "price-asc" ? "asc" : "desc");
  } else if (s.sort === "newest") q.set("sortBy", "newest");
  if (s.page && s.page > 1) q.set("page", String(s.page));
  return q.toString();
}

export const activeFilterCount = (s: VenueSearch) =>
  s.area.length +
  s.sport.length +
  (s.minPrice !== undefined || s.maxPrice !== undefined ? 1 : 0) +
  (s.date ? 1 : 0);
