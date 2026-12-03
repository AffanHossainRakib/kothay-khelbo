import Link from "next/link";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "About",
  "Kothay Khelbo puts every free turf hour in Dhaka online, so players can book in a minute and owners can stop managing bookings by phone.",
);

export default function AboutPage() {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-balance sm:text-4xl">
          Booking a game shouldn't start with ten phone calls.
        </h1>
        <p className="text-lg text-muted-foreground">
          In Dhaka, booking a turf usually means calling around, asking which
          hour is free and sending an advance on bKash before anyone confirms.
          Kothay Khelbo (“where do we play?”) puts every free hour online.
        </p>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">For players</h2>
        <p className="text-muted-foreground">
          You see the real free hours for each field, with the price of every
          hour before you pay. Two people can never book the same hour: the
          first payment wins and the other person sees it straight away.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">For turf owners</h2>
        <p className="text-muted-foreground">
          Your schedule lives in one place. Online bookings, hours you sell by
          phone and maintenance blocks all share the same calendar, so nothing
          is double-booked. Each month you see your bookings, the commission and
          what you earned.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Where we are</h2>
        <p className="text-muted-foreground">
          We started with venues in Aftabnagar, Rampura, Motijheel and Wari, and
          add new areas as turf owners join.
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/venues">Find a venue</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/contact">Contact us</Link>
        </Button>
      </div>
    </article>
  );
}
