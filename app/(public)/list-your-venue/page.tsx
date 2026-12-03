import { pageMetadata } from "@/lib/metadata";
import { getAreas, getSports } from "@/lib/venues";
import { ApplicationForm } from "./_components/ApplicationForm";

export const metadata = pageMetadata(
  "List your venue",
  "Apply to list your turf or court on Kothay Khelbo: verify your email, add your trade licence and your venue, and start taking online bookings once approved.",
);

export default async function ListYourVenuePage() {
  const [areas, sports] = await Promise.all([getAreas(), getSports()]);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-[-0.02em]">
          List your venue
        </h1>
        <p className="max-w-prose text-muted-foreground">
          Tell us about you and your first venue. Have your trade licence and
          one to three photos of the playing area ready. It takes about five
          minutes, and there's no fee to apply.
        </p>
      </div>
      <ApplicationForm areas={areas} sports={sports} />
    </div>
  );
}
