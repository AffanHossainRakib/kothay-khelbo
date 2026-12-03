import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/PageHeader";
import { getAreas, getSports } from "@/lib/venues";
import { VenueWizard } from "./_components/VenueWizard";

export const metadata: Metadata = { title: "Add a venue" };

export default async function NewVenuePage() {
  const [areas, sports] = await Promise.all([getAreas(), getSports()]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Add a venue"
        description="Five short steps. An admin reviews the venue before players can find it."
      />
      <VenueWizard areas={areas} sports={sports} />
    </div>
  );
}
