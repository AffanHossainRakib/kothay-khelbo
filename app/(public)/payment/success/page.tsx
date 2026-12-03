import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentStatus } from "./_components/PaymentStatus";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
};

// SSLCommerz → API (validates) → here with ?tranId=. The page only shows what
// the API says; it never confirms anything itself.
export default function PaymentSuccessPage({
  searchParams,
}: PageProps<"/payment/success">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-10 sm:px-6">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Status searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Status({
  searchParams,
}: Pick<PageProps<"/payment/success">, "searchParams">) {
  const { tranId } = await searchParams;
  return <PaymentStatus tranId={typeof tranId === "string" ? tranId : ""} />;
}
