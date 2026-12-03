import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "FAQ",
  "Answers about booking, holds, payment, cancellation and refunds, and listing your turf on Kothay Khelbo.",
);

const faqs = [
  {
    q: "Can two people book the same hour?",
    a: "No. Each hour can be taken only once. If two people try at the same moment, one gets it and the other is told the hour was just booked.",
  },
  {
    q: "How long are my hours held while I pay?",
    a: "10 minutes. If you don't finish paying in that time, the hours become free again and you can start over.",
  },
  {
    q: "How do I pay?",
    a: "Online through SSLCommerz, with bKash, Nagad, Rocket or a debit or credit card. Bookings are paid in full; there is no pay-at-venue option.",
  },
  {
    q: "Why do some hours cost more?",
    a: "Each field has a regular and a peak price. Peak applies from 6 PM until closing, and all day on Friday and Saturday. You always see the price of each hour before paying.",
  },
  {
    q: "Can I cancel and get a refund?",
    a: "Cancel at least 24 hours before your start time and a refund request goes to our team. Cancellations within 24 hours aren't refunded.",
  },
  {
    q: "The venue is open past midnight. Which date is my 1 AM booking on?",
    a: "Hours after midnight belong to the evening they follow. A 1 AM game on the night of 5 December shows under 5 December.",
  },
  {
    q: "How do I list my turf?",
    a: "Use “List your venue”. After you verify your email and send your trade licence and venue details, we review your application and email you a login.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="text-muted-foreground">
          Can't find your answer?{" "}
          <Link
            href="/contact"
            className="font-semibold text-foreground underline hover:text-muted-foreground"
          >
            Send us a message
          </Link>
          .
        </p>
      </div>
      <Accordion type="single" collapsible defaultValue="item-0">
        {faqs.map((item, i) => (
          <AccordionItem key={item.q} value={`item-${i}`}>
            <AccordionTrigger className="text-base">{item.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
