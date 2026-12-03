# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Players (primary)**: young people in Dhaka who play football, cricket or badminton with friends, booking on their phones
  (often on mobile data) after work or college. Job: find a venue in their area with a free hour tonight or this weekend,
  book it, pay, and show up. Public pages speak to them first.
- **Turf owners**: run one or more venues in areas like Aftabnagar, Rampura, Motijheel, Wari. Job: take online bookings,
  block hours sold offline, mark bookings completed or no-show, and see earnings. They apply through `/list-your-venue`;
  the home page gives them one section, not equal weight.
- **Admins**: platform staff. Approve owners and venues, manage users, areas, sports and the commission rate, handle
  refunds, read stats and audit logs.

## Product Purpose

Kothay Khelbo ("Where should we play?") is a multi-venue turf and court booking marketplace for Dhaka. Owners list
venues, fields and hourly slots; players search, see real free hours, book 1 to 3 consecutive hours and pay online. The
platform takes a commission per booking. Success: a player goes from "we want to play tonight" to a confirmed, paid hour
in about a minute, and an owner stops managing bookings over phone calls and WhatsApp.

## Positioning

Live hourly availability across many Dhaka venues in one place, with real online payment and a guaranteed hour: a slot
can never be double-booked (database-level lock) and a booking is confirmed only after the payment is validated on the
server. Today players phone each turf one by one.

## Operating Context

- Structure: Venue → Field → hourly Slot. Opening hours can run past midnight (e.g. 6 AM to 2 AM on the same business date).
- Peak pricing after 6 PM and on Fri/Sat. Prices in whole taka (`৳`, lakh grouping), times in 12-hour Asia/Dhaka.
- An unpaid booking holds its hours for 10 minutes while the player pays through SSLCommerz (sandbox; bKash, Nagad, card).
- Booking states: pending payment, confirmed, completed, cancelled, no-show, expired.
- Cancelling 24 hours or more ahead creates a refund request for admin approval; later cancels get no refund.
- Three areas of the app: public + player (`/`, `/venues`, `/dashboard`), owner (`/owner`), admin (`/admin`).
- Programming Hero assignments B7A6 (API) and B7A7 (web app), due about 2026-11-24, judged largely on UI/UX and
  responsiveness and shown in a 5 to 10 minute demo video. Also meant as a portfolio piece and a product that could be
  sold to Dhaka turf owners.

## Capabilities and Constraints

- Stack is fixed: Next.js 16 App Router (Cache Components on), Tailwind CSS, shadcn/ui, lucide-react, Sonner, TanStack
  Query, React Hook Form + Zod, Recharts, `next/image`. Deployed on Vercel.
- Redesign scope (user's choice, 2026-11-23): **every page of the website**, public, player, owner and admin.
- Every screen needs loading (skeleton), empty and error states; works at 375 px with no horizontal page scroll; light and
  dark themes; one-click demo login for all three roles on `/login`.
- Rules in `..docs/design-guide.md` (formatting, states, forms, accessibility) stay binding unless a new DESIGN.md replaces
  a specific visual rule.
- Out of scope, never shown as features: split payment, recurring bookings, owner subscriptions, SMS, tournaments,
  matchmaking, discount codes.
- Language: **English UI only**. No Bangla interface text planned (the name itself is Bangla).

## Brand Commitments

- "Kothay Khelbo" is a working name that may change later; no logo exists yet, so a wordmark is used.
- Look and feel (user's choice, 2026-11-23): **familiar, but premium**, held to Airbnb's craft level. Patterns players
  already know from big booking marketplaces (one segmented search, category tabs, photo-led venue grid, listing page with
  a sticky booking box), executed with restraint. Themed gimmicks (jerseys, scoreboards, departure boards) were shown and
  rejected. This replaces the earlier "Turf" green palette.

## Evidence on Hand

- Seeded venues with believable Dhaka names, areas, fields, prices and hours (`kothay-khelbo-server/prisma/seedData.ts`).
- Venue photos are Unsplash images referenced in the seed (sports pitches and courts); real per-venue photos do not exist yet.
- No real customers, reviews, testimonials, booking counts, partner venues or press. Never invent them ("500+ turfs",
  "trusted by" strips, star ratings that aren't from the API).

## Product Principles

1. Availability first: the free hour is the product; show it as early and as plainly as possible.
2. Trust through truth: show real prices, real holds and real states; never fake numbers or urgency.
3. Phone first, one-handed: a player books standing outside a turf on mobile data.
4. Owners and admins get speed and clarity over decoration.

## Accessibility & Inclusion

WCAG 2.2 AA: visible focus, full keyboard use, 44 px touch targets, slot buttons with `aria-pressed` and full spoken
labels, polite announcements for the payment hold timer, `prefers-reduced-motion` respected.
