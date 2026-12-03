import assert from "node:assert/strict";
import { test } from "node:test";
import type { z } from "zod";
import {
  fieldSchema,
  fieldsStepSchema,
  locationSchema,
  parseVenueSearch,
  rejectSchema,
  venueSearchQuery,
} from "../../../lib/schemas/venue.ts";

const paths = (schema: z.ZodType, data: unknown) => {
  const result = schema.safeParse(data);
  return result.success
    ? []
    : [...new Set(result.error.issues.map((i) => i.path.join(".")))];
};

const SPORT = "8869b7a0-eb09-4a52-9441-11fd4d49841e";
const AREA = "04f11da3-d708-4567-a30c-955ce3a40906";
const field = {
  name: "Field A",
  sportId: SPORT,
  basePrice: 1800,
  peakPrice: 2400,
};
const location = {
  areaId: AREA,
  address: "Block C, Road 4",
  mapUrl: "",
  openHour: 6,
  closeHour: 26,
};

test("T6: peak price must be at least the regular price (same as the API)", () => {
  assert.deepEqual(paths(fieldSchema, field), []);
  assert.deepEqual(paths(fieldSchema, { ...field, peakPrice: 1800 }), []);
  assert.deepEqual(paths(fieldSchema, { ...field, peakPrice: 1200 }), [
    "peakPrice",
  ]);
  assert.deepEqual(paths(fieldSchema, { ...field, basePrice: 50 }), [
    "basePrice",
  ]);
});

test("T6: 1 to 10 fields", () => {
  assert.deepEqual(paths(fieldsStepSchema, { fields: [] }), ["fields"]);
  assert.deepEqual(paths(fieldsStepSchema, { fields: Array(11).fill(field) }), [
    "fields",
  ]);
});

test("T6: hours may pass midnight but stay within 24 hours", () => {
  assert.deepEqual(paths(locationSchema, location), []);
  assert.deepEqual(paths(locationSchema, { ...location, closeHour: 6 }), [
    "closeHour",
  ]);
  assert.deepEqual(
    paths(locationSchema, { ...location, openHour: 5, closeHour: 30 }),
    ["closeHour"],
  );
});

test("T6: the map link is optional and http(s) only", () => {
  assert.deepEqual(
    paths(locationSchema, { ...location, mapUrl: "https://maps.app.goo.gl/x" }),
    [],
  );
  assert.deepEqual(
    paths(locationSchema, { ...location, mapUrl: "javascript:alert(1)" }),
    ["mapUrl"],
  );
});

test("T6: rejecting needs a short reason", () => {
  assert.deepEqual(paths(rejectSchema, { reason: "bad" }), ["reason"]);
  assert.deepEqual(paths(rejectSchema, { reason: "Photos are blurry" }), []);
});

test("T6: search params parse into filters, dropping junk", () => {
  assert.deepEqual(
    parseVenueSearch({
      area: "rampura,wari,<script>",
      sport: "football",
      minPrice: "3000",
      maxPrice: "1000",
      sortBy: "price",
      sortOrder: "desc",
      page: "2",
    }),
    {
      area: ["rampura", "wari"],
      sport: ["football"],
      minPrice: 1000,
      maxPrice: 3000,
      searchTerm: "",
      sort: "price-desc",
      page: 2,
    },
  );
  const empty = parseVenueSearch({ page: "-1", minPrice: "abc" });
  assert.equal(empty.page, 1);
  assert.equal(empty.minPrice, undefined);
  assert.equal(empty.sort, "rating");
});

test("T6: filters round-trip through the URL", () => {
  const s = parseVenueSearch({
    area: "wari",
    sortBy: "price",
    page: "3",
    searchTerm: "arena",
    date: "2026-12-05",
  });
  assert.equal(s.date, "2026-12-05");
  assert.equal(parseVenueSearch({ date: "soon" }).date, undefined);
  const again = parseVenueSearch(
    Object.fromEntries(new URLSearchParams(venueSearchQuery(s))),
  );
  assert.deepEqual(again, s);
  assert.equal(venueSearchQuery({ sort: "rating", page: 1 }), "");
});
