import Link from "next/link";

const columns = [
  {
    title: "Players",
    links: [
      { href: "/venues", label: "Find a venue" },
      { href: "/how-it-works", label: "How booking works" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Turf owners",
    links: [
      { href: "/list-your-venue", label: "List your venue" },
      { href: "/login", label: "Owner login" },
    ],
  },
  {
    title: "Kothay Khelbo",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted">
      <div className="page-wrap">
        <div className="grid gap-8 py-10 sm:grid-cols-3">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-sm font-semibold">{col.title}</h2>
              <ul className="mt-3 flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="rounded-sm text-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t py-6 text-sm text-muted-foreground">
          Kothay Khelbo · Turf and court booking in Dhaka · Payments by
          SSLCommerz
        </p>
      </div>
    </footer>
  );
}
