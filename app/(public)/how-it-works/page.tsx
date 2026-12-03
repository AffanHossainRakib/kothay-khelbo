import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "How it works",
  "How to find a free turf, hold your hours and pay online, and how turf owners list their venues on Kothay Khelbo.",
);

const playerSteps = [
  {
    title: "Search",
    text: "Choose an area, a sport and a date. Only venues with free hours on that date are shown.",
  },
  {
    title: "Hold your hours",
    text: "Pick one to three hours in a row. They're held for you for 10 minutes while you pay.",
  },
  {
    title: "Pay with SSLCommerz",
    text: "Pay with bKash, Nagad, Rocket or a card. Your booking is confirmed once the payment is verified, and you get an email.",
  },
  {
    title: "Play, then review",
    text: "Cancel at least 24 hours before the start for a refund request. After you play, you can review the venue.",
  },
];

const ownerSteps = [
  {
    title: "Apply",
    text: "Verify your email, then send your details, trade licence and your first venue with its fields and prices.",
  },
  {
    title: "Get approved",
    text: "We check your application, usually within two working days. Once approved, you get an email with your login.",
  },
  {
    title: "Take bookings",
    text: "Players book and pay online. Block hours for maintenance or for bookings you take by phone, so nobody double-books.",
  },
  {
    title: "Track earnings",
    text: "See every booking per field and date, mark games as played, and check what you earned each month after commission.",
  },
];

function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-4 rounded-xl border p-5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background tabular-nums">
            {i + 1}
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="font-medium">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
          How Kothay Khelbo works
        </h1>
        <p className="max-w-prose text-muted-foreground">
          Players book hours online. Turf owners list their venues and keep
          their schedule in one place.
        </p>
      </div>

      <Tabs defaultValue="players" className="gap-6">
        <TabsList>
          <TabsTrigger value="players">For players</TabsTrigger>
          <TabsTrigger value="owners">For turf owners</TabsTrigger>
        </TabsList>
        <TabsContent value="players" className="flex flex-col gap-6">
          <Steps steps={playerSteps} />
          <Button asChild className="self-start">
            <Link href="/venues">Find a venue</Link>
          </Button>
        </TabsContent>
        <TabsContent value="owners" className="flex flex-col gap-6">
          <Steps steps={ownerSteps} />
          <Button asChild className="self-start">
            <Link href="/list-your-venue">Apply as an owner</Link>
          </Button>
        </TabsContent>
      </Tabs>

      <section className="flex flex-col gap-2 rounded-xl border p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <span aria-hidden className="size-2 rounded-full bg-peak" />
          Regular and peak prices
        </h2>
        <p className="text-sm text-muted-foreground">
          Each field has a regular and a peak hourly price. Peak applies from 6
          PM until closing, and all day on Friday and Saturday. The price of
          every hour is shown before you pay.
        </p>
      </section>
    </div>
  );
}
