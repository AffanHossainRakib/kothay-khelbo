---
version: 1
slug: "app-public-page-tsx"
primary_target: "app/(public)/page.tsx"
related_targets: ["app/(public)/venues/page.tsx","app/(public)/venues/[id]/page.tsx"]
---

## Scope
Home page (`/`), Persuade. Sets the visual world for every page; venues search, venue page, auth, dashboards inherit it (Operate surfaces apply it with restraint).

## Audience and job
Dhaka players on phones, deciding where to play tonight. Action: search by area, sport and date, then open a venue with a free hour. Proof: real free hours and prices from the API. No invented ratings, counts or testimonials.

## Direction contract
THESIS: Browse Dhaka's turfs the way you browse stays: one segmented search, sport tabs, a photo-led grid where every card already shows tonight's free hours. Refuses the hero-banner-plus-feature-cards landing page.
OWN-WORLD: White ground, near-black ink (#222), soft grey surfaces, one deepened coral brand colour for the single primary action, search button and selected state. Figtree throughout. Rounded pill search, 14px photo radius, hairline dividers, shadow only on the search pill and on hover. Hour chips are small outlined tabular-number pills.
STORY: The visitor sees the search and real venues with free hours at once, understands availability is live, taps an hour or a card, and books.
FIRST VIEWPORT: Header with wordmark left, segmented pill search (Where, Sport, When, round coral search button) centre, List your venue and account right; sport tab row with icons under it; then "Free tonight in <area>" heading and a 4-column grid (1 column on phones) of venue photo cards with a white tag pill, name, area and sports, price per hour, and free-hour chips. The search is the primary action.
FORM: Grounded candidate "Marketplace (Airbnb bar)", 1st of the safer-register lineup. seed:42e0e06e49078f16
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
