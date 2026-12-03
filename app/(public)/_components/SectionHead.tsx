import Link from "next/link";

// Section title with a "see all" link on the right (home page lists).
export function SectionHead({
  id,
  title,
  href,
  link,
}: {
  id: string;
  title: string;
  href: string;
  link: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-[22px] font-bold tracking-[-0.01em]">
        {title}
      </h2>
      <Link
        href={href}
        className="shrink-0 rounded-sm text-sm font-semibold underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {link}
      </Link>
    </div>
  );
}
