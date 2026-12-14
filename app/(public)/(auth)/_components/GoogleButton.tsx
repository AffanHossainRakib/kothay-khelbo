import { Button } from "@/components/ui/button";

type Props = {
  text: "continue_with" | "signup_with";
  // Where to land after login (the login page's ?next=). Sanitized on the
  // server before it is stored; never trusted as-is.
  next?: string | null;
  // The parent form is submitting: show a disabled button instead of a link.
  disabled?: boolean;
};

const LABELS: Record<Props["text"], string> = {
  continue_with: "Continue with Google",
  signup_with: "Sign up with Google",
};

// Google's official multicolour "G" logo. Brand colours are the one allowed
// exception to "tokens only"; the logo itself is never recoloured or redrawn.
function GoogleG() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.4-1.04 2.59-2.22 3.38v2.81h3.59c2.1-1.93 3.27-4.77 3.27-8.2z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.59-2.81c-.99.66-2.26 1.06-3.69 1.06-2.84 0-5.24-1.91-6.1-4.46H2.18v2.9C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.9 14.13c-.22-.66-.35-1.36-.35-2.13s.13-1.47.35-2.13V6.97H2.18C1.43 8.45 1 10.17 1 12s.43 3.55 1.18 5.03l3.72-2.9z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.72 2.9c.86-2.55 3.26-4.59 6.1-4.59z"
      />
    </svg>
  );
}

// Our own full-width button: a plain link to /auth/google, which redirects to
// Google's account chooser. Google returns to /auth/google/callback, where the
// one-time code is exchanged server-side. No Google script, popup or iframe.
export function GoogleButton({ text, next, disabled = false }: Props) {
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

  const label = LABELS[text];
  const href = next
    ? `/auth/google?next=${encodeURIComponent(next)}`
    : "/auth/google";

  if (disabled) {
    return (
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled
      >
        <GoogleG />
        {label}
      </Button>
    );
  }

  return (
    <Button asChild variant="outline" size="lg" className="w-full">
      {/* A plain <a>: Next's <Link> would prefetch the redirect route. */}
      <a href={href}>
        <GoogleG />
        {label}
      </a>
    </Button>
  );
}
