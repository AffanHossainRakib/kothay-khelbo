import { CircleCheckIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Shown after a successful submit: what happens next, in order.
export function Submitted({ email }: { email: string }) {
  return (
    <section
      aria-live="polite"
      className="flex flex-col gap-5 rounded-xl border p-6"
    >
      <div className="flex items-center gap-3">
        <CircleCheckIcon aria-hidden className="size-6 text-foreground" />
        <h2 className="text-xl font-bold">Application sent</h2>
      </div>
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
        <li>
          We emailed a confirmation to{" "}
          <span className="font-medium break-words">{email}</span>.
        </li>
        <li>
          An admin checks your trade licence and photos, usually within one
          working day.
        </li>
        <li>
          If it's approved, you get an email with a temporary password. Log in,
          choose your own password, and your venue is already live.
        </li>
        <li>
          If something needs fixing, the email says what, and you can apply
          again.
        </li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/how-it-works">How it works for owners</Link>
        </Button>
      </div>
    </section>
  );
}
