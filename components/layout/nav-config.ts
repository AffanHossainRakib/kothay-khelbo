export type NavItem = { href: string; label: string };

// Pages in the header menu (AccountDropdown).
export const publicNav: NavItem[] = [
  { href: "/venues", label: "Venues" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export type DashboardRole = "player" | "owner" | "admin";

// One menu per role. The first item is the area's home and only matches exactly;
// the others also match their sub-pages (e.g. /owner/venues/new).
export const dashboardNav: Record<
  DashboardRole,
  { label: string; items: NavItem[] }
> = {
  player: {
    label: "Player",
    items: [
      { href: "/dashboard", label: "My bookings" },
      { href: "/dashboard/payments", label: "Payments" },
      { href: "/dashboard/profile", label: "Profile" },
    ],
  },
  owner: {
    label: "Owner",
    items: [
      { href: "/owner", label: "Overview" },
      { href: "/owner/venues", label: "Venues" },
      { href: "/owner/bookings", label: "Bookings" },
      { href: "/owner/earnings", label: "Earnings" },
      { href: "/owner/profile", label: "Profile" },
    ],
  },
  admin: {
    label: "Admin",
    items: [
      { href: "/admin", label: "Dashboard" },
      { href: "/admin/venues", label: "Venues" },
      { href: "/admin/users", label: "Users" },
      { href: "/admin/payments", label: "Payments" },
      { href: "/admin/refunds", label: "Refunds" },
      { href: "/admin/audit-logs", label: "Audit logs" },
      { href: "/admin/settings", label: "Settings" },
      { href: "/admin/profile", label: "Profile" },
    ],
  },
};

export function isActive(pathname: string, href: string, isAreaHome: boolean) {
  if (isAreaHome || href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
