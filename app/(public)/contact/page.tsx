import { pageMetadata } from "@/lib/metadata";
import { ContactForm } from "./_components/ContactForm";

export const metadata = pageMetadata(
  "Contact",
  "Questions about a booking, a refund or listing your turf? Send the Kothay Khelbo team a message.",
);

export default function ContactPage() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[2fr_3fr]">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
          Contact us
        </h1>
        <p className="text-muted-foreground">
          Questions about a booking, a refund or listing your turf? Send us a
          message and we'll reply to your email within one working day.
        </p>
        <div className="flex flex-col gap-1 rounded-xl border p-4 text-sm">
          <h2 className="font-medium">About a booking?</h2>
          <p className="text-muted-foreground">
            Include the venue, the date and the time, so we can find it quickly.
          </p>
        </div>
      </div>
      <div className="rounded-2xl border p-5 sm:p-6">
        <ContactForm />
      </div>
    </div>
  );
}
