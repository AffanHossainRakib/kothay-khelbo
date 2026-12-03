import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetch } from "@/lib/auth/session";
import { getAreas, getSports } from "@/lib/venues";
import { CatalogList } from "./_components/CatalogList";
import { CommissionForm } from "./_components/CommissionForm";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Settings"
        description="The platform's commission, and the areas and sports venues can choose from."
      />
      <Section title="Commission">
        <Suspense fallback={<Skeleton className="h-32 max-w-md" />}>
          <Commission />
        </Suspense>
      </Section>
      <Section title="Areas">
        <Suspense fallback={<Skeleton className="h-24" />}>
          <Areas />
        </Suspense>
      </Section>
      <Section title="Sports">
        <Suspense fallback={<Skeleton className="h-24" />}>
          <Sports />
        </Suspense>
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

async function Commission() {
  const { commissionPercent } = await authFetch<{ commissionPercent: number }>(
    "/settings/commission",
  );
  return <CommissionForm current={commissionPercent} />;
}

async function Areas() {
  const areas = await getAreas();
  return (
    <CatalogList
      kind="areas"
      items={areas.map((a) => ({
        id: a.id,
        name: a.name,
        count: a.venueCount,
      }))}
    />
  );
}

async function Sports() {
  return <CatalogList kind="sports" items={await getSports()} />;
}
