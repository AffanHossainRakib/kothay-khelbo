// Line icons for the seeded sports (drawn for this app, 24px, 1.8 stroke, the
// same weight as lucide). Sports an admin adds later get the plain ball.
const PATHS: Record<string, React.ReactNode> = {
  football: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m12 7 4 3-1.5 5h-5L8 10z" />
    </>
  ),
  futsal: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M12 4v16" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  cricket: (
    <>
      <path d="M5 19 16 8M14 6l4 4" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  badminton: (
    <>
      <path d="M7 17l7-7M14 4l6 6-4 1-3-3z" />
      <circle cx="6" cy="18" r="2" />
    </>
  ),
};

export function SportIcon({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[slug] ?? <circle cx="12" cy="12" r="9" />}
    </svg>
  );
}
