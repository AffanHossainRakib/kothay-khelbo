import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageHeaderSkeleton } from "@/components/shared/skeletons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authFetch } from "@/lib/auth/session";
import { ApiRequestError } from "@/lib/errors";
import { getAreas, getSports } from "@/lib/venues";
import type { VenueDetail } from "@/types/venue";
import { BlocksTab } from "./_components/BlocksTab";
import { DeleteVenueButton } from "./_components/DeleteVenueButton";
import { DetailsTab } from "./_components/DetailsTab";
import { FieldsTab } from "./_components/FieldsTab";

export const metadata: Metadata = { title: "Manage venue" };

export default function ManageVenuePage({
  params,
}: PageProps<"/owner/venues/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <PageHeaderSkeleton />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <ManageVenue params={params} />
    </Suspense>
  );
}

async function ManageVenue({
  params,
}: Pick<PageProps<"/owner/venues/[id]">, "params">) {
  const { id } = await params;
  let venue: VenueDetail;
  try {
    venue = await authFetch<VenueDetail>(
      `/venues/my/${encodeURIComponent(id)}`,
    );
  } catch (err) {
    // Missing, deleted, malformed id or another owner's venue: same 404 page.
    if (err instanceof ApiRequestError && [400, 403, 404].includes(err.status))
      notFound();
    throw err;
  }
  const [areas, sports] = await Promise.all([getAreas(), getSports()]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Link
            href="/owner/venues"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            My venues /
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-[-0.02em]">
              {venue.name}
            </h1>
            <StatusBadge status={venue.status} />
          </div>
        </div>
        <DeleteVenueButton id={venue.id} name={venue.name} />
      </div>

      {venue.status === "REJECTED" && (
        <Alert variant="destructive">
          <AlertTitle>Rejected by an admin</AlertTitle>
          <AlertDescription>
            {venue.rejectionReason} Saving any change sends the venue back for
            review.
          </AlertDescription>
        </Alert>
      )}
      {venue.status === "PENDING" && (
        <Alert>
          <AlertTitle>Waiting for review</AlertTitle>
          <AlertDescription>
            Players can find this venue once an admin approves it.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="fields">
            Fields ({venue.fields.length})
          </TabsTrigger>
          <TabsTrigger value="blocks">Blocked hours</TabsTrigger>
        </TabsList>
        <TabsContent value="details" className="pt-4">
          <DetailsTab venue={venue} areas={areas} />
        </TabsContent>
        <TabsContent value="fields" className="pt-4">
          <FieldsTab venue={venue} sports={sports} />
        </TabsContent>
        <TabsContent value="blocks" className="pt-4">
          <BlocksTab venue={venue} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
