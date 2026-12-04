# Kothay Khelbo

"Kothay Khelbo" is Bangla for "Where should we play?". It's a booking marketplace for turfs and courts in Dhaka. Players find a free hour, hold it for 10 minutes and pay online with SSLCommerz. Owners manage venues, blocked hours and earnings. Admins approve owners and venues, handle refunds and watch the numbers.

This repo is the Next.js web app (Programming Hero assignment B7A7). The API is [kothay-khelbo-server](https://github.com/AffanHossainRakib/kothay-khelbo-server).

| | |
|---|---|
| Live app | https://kothaykhelbo.itsaffan.com |
| Live API | https://api.kothaykhelbo.itsaffan.com/api/v1 |
| API docs (Postman) | https://documenter.getpostman.com/view/45904896/2sBYPwZCWs |
| Demo login | one click on `/login` for Player, Owner and Admin |
| Demo admin | `admin@kothaykhelbo.demo` / `Admin@1234` |

## Pages (33)
- **Public:** home with search, venue search (`/venues`, filters in the URL), venue details with the hour picker and reviews, about, how it works, FAQ, contact, list your venue (multi-step owner application), checkout with the hold timer, payment success (waits for the server to confirm) and payment cancelled.
- **Auth:** login with one-click demo buttons and Google, register with an email code, forgot password, forced password change.
- **Player (`/dashboard`):** my bookings (cancel with refund rule, review), payments, profile.
- **Owner (`/owner`):** overview (today's games), venues, add-venue wizard, manage venue (details, photos, fields, blocked hours), bookings (mark played/no-show), earnings chart, profile.
- **Admin (`/admin`):** dashboard (revenue and area charts, top venues), venues and owner applications, users, payments, refunds, audit logs, settings (commission, areas, sports), profile.
- Plus `not-found`, `error`, `global-error` and `loading` for every area.

## Tech stack
Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript (strict), Tailwind CSS 4, shadcn/ui (Radix), lucide-react, TanStack Query, Zustand, React Hook Form + Zod, Recharts, Sonner, next-themes, Biome. Deployed on Vercel.

## How it's built
```mermaid
flowchart LR
  B[Browser] -->|pages| SC[Server Components<br/>read cookies, call the API]
  B -->|forms that set cookies| SA[Server Actions<br/>login, logout, register]
  B -->|TanStack Query, mutations| PX["/api/[...path] proxy"]
  SC --> API[Kothay Khelbo API]
  SA --> API
  PX -->|Bearer token from the httpOnly cookie,<br/>visitor IP + shared secret| API
```
- **Server Components by default.** Pages fetch on the server and stream inside `<Suspense>` with skeletons the same shape as the content. `"use client"` only where there's interaction: the hour picker, dialogs, forms, charts, filters.
- **Tokens never reach JavaScript.** Login stores the access and refresh tokens in httpOnly cookies on this domain. `proxy.ts` refreshes an expiring token before a page renders and redirects by role (`/dashboard` players, `/owner` owners, `/admin` admins; a temporary password locks the account to `/change-password`).
- **One proxy for browser calls.** Client components call `/api/...` on this origin; the route handler adds the token, the visitor's IP and a shared secret (so the API's per-visitor rate limits work) and forwards to the API. No CORS, no tokens in the browser.
- **Caching:** venue details, areas and sports use `"use cache"` with tags, cleared with `updateTag` when an owner or admin changes them. Anything per user or live (slots, bookings, payments) is never cached.
- **URL state:** search, filters, sort, status tabs, date ranges and pages all live in the URL, so every view can be shared and the back button works.
- **Zustand** only where state crosses steps: the owner application and add-venue wizard drafts, and the selected hours on the venue page.
- **Optimistic updates:** cancelling a booking and marking a game played/no-show update the screen at once and roll back with a toast if the API refuses.
- **Forms:** React Hook Form + Zod everywhere; the shared schemas match the API's rules and have tests.
- **Payments:** Pay calls the API, which starts an SSLCommerz session; the browser goes to the gateway. After paying, the API validates the payment and redirects back to `/payment/success`, which polls until the booking is confirmed (the IPN can arrive after the browser).
- **Design:** mobile-first, light and dark themes from one set of tokens, WCAG AA (keyboard-friendly hour grid and star rating, polite live regions for the hold timer), `next/image` for every photo.

## Run it locally
The API must be running (see the server README).

```bash
pnpm install
cp .env.example .env.local   # fill in the values
pnpm dev                     # http://localhost:3000
```

| Script | What it does |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Next.js |
| `pnpm test` | unit tests for helpers and Zod schemas (`test/`, Node's test runner) |
| `pnpm lint` / `pnpm format` | Biome |

UI flows with [Maestro](https://maestro.dev) (web), with both servers running:
```bash
maestro test -p web --headless .maestro/demo-login/
maestro test -p web --headless .maestro/search/
maestro test -p web --headless .maestro/booking/
```
The API allows 5 logins per 15 minutes per visitor, and four flows log in, so run the login flows at most once per 15 minutes.

### Environment variables
| Name | Purpose |
|---|---|
| `API_URL` | the API base URL, e.g. `http://localhost:5000/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | this app's URL (Open Graph links) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in button (same client id as the API) |
| `INTERNAL_API_SECRET` | shared with the API; lets it trust the forwarded visitor IP |

## Future features
Split payment between teammates, recurring weekly bookings, owner subscriptions and payouts, SMS reminders, tournaments and matchmaking, discount codes.

## Credits
Venue photos from [Unsplash](https://unsplash.com) (free licence).
