---
name: Kothay Khelbo
description: Book a turf in Dhaka the way you browse stays. Marketplace world, picked 2026-11-23.
colors:
  ink: "#222222"
  ink-muted: "#6a6a6a"
  ground: "#ffffff"
  surface-soft: "#f7f7f7"
  hairline: "#ebebeb"
  control-line: "#dddddd"
  coral: "#d93a32"
  error: "#b42318"
  dark-ground: "#121212"
  dark-card: "#1a1a1a"
  dark-ink: "#ededed"
  dark-ink-muted: "#a3a3a3"
  dark-hairline: "#2e2e2e"
  dark-coral: "#ff6b61"
  dark-on-coral: "#1f0a08"
  dark-error: "#f97066"
typography:
  page-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  section-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.3
  card-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  control: "10px"
  card: "14px"
  photo: "14px"
  pill: "9999px"
spacing:
  gutter-phone: "16px"
  gutter-tablet: "24px"
  gutter-desktop: "40px"
  page-max: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    height: "40px"
  button-primary-large:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "40px"
  search-pill:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "6px"
  search-button:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    size: "48px"
  tag-pill:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  hour-chip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "4px 8px"
  hour-slot-picked:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ground}"
    rounded: "{rounded.card}"
    height: "56px"
  status-confirmed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
---

# Design System: Kothay Khelbo

## Overview

Browse Dhaka's turfs the way you browse stays. One segmented search in the header, a row of sport tabs, and a photo-led grid where every card already says what it costs and when it's open. Familiar marketplace patterns (players already know them from Airbnb and Booking.com), executed with restraint: white ground, near-black ink, one coral colour, hairline borders, real photos doing the talking.

The world refuses the hero-banner-plus-feature-cards landing page. The home page opens straight on real venues with hours free today.

Mode by surface: public pages (home, search, venue) are Persuade and carry the world in full. Dashboards (player, owner, admin) and auth are Operate: same tokens, type and shapes, applied quietly; no photos except where the content is a venue.

Source of truth: `app/globals.css` (tokens for light and `.dark`). This file describes them; it never overrides them.

## Colors

### Primary
- **Coral** `#d93a32` (dark: `#ff6b61` with `#1f0a08` text). White on coral is 4.56:1. Used only for: the single main button in a view, the round search button, picked hours in the slot picker, checked checkboxes, the wordmark, the 404 numeral.

### Neutral
- **Ink** `#222222` text and the selected state of tabs, dates and fields (dark: `#ededed`).
- **Ink muted** `#6a6a6a` secondary text (5.4:1 on white, 5.05:1 on soft grey).
- **Ground** `#ffffff`, **soft surface** `#f7f7f7` (footer, owner band, hover), **hairline** `#ebebeb` (dividers, card borders), **control line** `#dddddd` (inputs, outline buttons, chips).
- **Error** `#b42318` (dark `#f97066`): errors and destructive actions only, always with a label or icon.

### Named Rules
- **One accent.** Coral is the only hue. Status badges are monochrome: confirmed/paid/approved/active are solid ink pills, pending is dashed, finished is grey, problems use the error red.
- **Peak is ink.** The peak-price marker is a small ink dot (`--peak`) with a "Peak" legend, never a second colour.
- **No coral small text on grey.** Coral on `#f7f7f7` is 4.26:1; links are ink and underlined.

## Typography

Figtree (Google Fonts, loaded by Next.js in `app/layout.tsx`, variable weights) for everything. Numbers that line up (money, hours, counts) use `tabular-nums`.

### Hierarchy
- Page title 26px / 700 / -0.01em (home and dashboards alike). Section title 22px / 700. Card title 15px / 700.
- Body 16px; secondary 14px muted. Segment and chip labels 12px / 700.
- Sentence case everywhere. No kickers or eyebrows above headings.

## Layout

- One page width: `page-wrap` utility (`app/globals.css`): max 1280px, gutters 16 / 24 / 40px.
- Venue grids use `VENUE_GRID` (`components/shared/VenueCard.tsx`): 1 / 2 / 3 / 4 columns, 24px column gap, 40px row gap. Lists of venues come in pages of 12 so every grid fills.
- Header: wordmark left, search pill centre, "List your venue" + theme + menu pill right (desktop). On phones the search becomes its own full-width pill row that opens a bottom sheet. Sticky only from `lg`.
- Venue page: title row, photo mosaic (main + two stacked; phones show the main photo), then two columns with a sticky booking box (24rem) on the right; on phones a sticky bottom bar appears once hours are picked.
- Dashboards: top bar (wordmark, area name, menu pill) and one row of underlined tabs; content in `page-wrap`.

## Elevation & Depth

Flat by default; elevation is declared once per element, border or shadow.
- `shadow-float` (`0 3px 12px rgb(0 0 0 / .08)`): the search pill, the booking box, the auth card, the menu pill on hover.
- `shadow-lift` (`0 6px 20px rgb(0 0 0 / .12)`): open menus, area tiles on hover.
- Venue photos zoom 3% on card hover (300ms ease-out). Nothing animates on scroll.

## Shapes

- Controls (buttons, inputs, selects, hour chips): 10px (`rounded-lg`).
- Cards, photos, slot buttons, date buttons: 14px (`rounded-xl`).
- Pills (`rounded-full`): the search, the menu button, tag pills on photos, filters/sort on the search page, field choices.

## Components

### Buttons
- Primary: coral, 40px (48px `lg`), semibold. Hover darkens coral 12%. One per view.
- Outline: white with the control line; hover turns the border ink.
- Dark: ink fill, white text, for the one owner call to action on the home page (a second action that must not compete with coral).

### Search
`components/layout/HeaderSearch.tsx`. Segments Where / Sport / When with 12px bold labels over muted values, dividers between, a 48px coral round search button. A focused segment shows an ink ring. Submits to `/venues?area=…&sport=…&date=…`; on `/venues` it starts from the URL.

### Sport tabs
`components/shared/SportTabs.tsx`. 24px line icons (`SportIcon.tsx`, drawn for this app) over 13px labels; the selected tab is ink with a 2px ink underline. Links, so they work without JS.

### Venue card
`components/shared/VenueCard.tsx`. 20:19 photo with a white tag pill ("Open till 2 AM" or "2 fields"), title and rating, area · sports, "from ৳1,200 per hour", and the opening hours as one outlined chip. The whole card is one link.

### Slot picker
Date strip (selected day is an ink tile), field pills (selected is ink), hour buttons 56px tall in a 3-column grid: free = control line, picked = coral, booked = grey with a strike, blocked = dashed, past = faded. Peak hours carry the ink dot.

### Status badge
`components/shared/StatusBadge.tsx`, the one mapping for every status (see Named Rules above).

### Navigation
Menu pill (menu icon + avatar or a grey person circle) opens the same dropdown on every screen: Log in / Sign up or the account links, then the site pages, then Log out. Dashboard tabs and status tabs are underlined text tabs.

## Do's and Don'ts

- Do let real venue photos carry the colour. Don't add gradients, glows, or tinted backgrounds.
- Do keep one coral element per view as the main action. Don't use coral for links, icons, or success.
- Do show real data (prices, hours, counts) in every block. Don't add feature-card grids, invented ratings, or "trusted by" strips.
- Do use the ink dot for peak prices. Don't bring back lime or any second accent.
- Do keep shadows to the search pill, floating boxes and hover. Don't put a border and a wide shadow on the same card.
