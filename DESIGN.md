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

<!-- impeccable:design-map -->
Name: Kothay Khelbo
Colors: primary: coral #d93a32; neutral: ink #222222; error: error #b42318; primary: dark-coral #ff6b61; neutral: ink-muted #6a6a6a; neutral: ground #ffffff; neutral: surface-soft #f7f7f7 (+9 more in the sidecar)
Fonts: Figtree (page-title, section-title, card-title, body, label)
Spacing: gutter-phone 16px, gutter-tablet 24px, gutter-desktop 40px, page-max 1280px
Radius: control 10px, card 14px, photo 14px, pill 9999px
Do:
- Do let real venue photos carry the colour.
- Do keep one coral element per view as the main action.
- Do show real data (prices, hours, counts) in every block.
- Do use the ink dot for peak prices.
- Do keep shadows to the search pill, floating boxes and hover.
Map: app/globals.css
Map: app/layout.tsx
Map: components/shared/VenueCard.tsx
Map: components/layout/HeaderSearch.tsx
Map: components/shared/SportTabs.tsx
Map: components/shared/StatusBadge.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
