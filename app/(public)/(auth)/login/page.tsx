import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { pageMetadata } from "@/lib/metadata";
import { AuthCard } from "../_components/AuthCard";
import { LoginForm } from "./_components/LoginForm";

export const metadata = pageMetadata(
  "Log in",
  "Log in to book turfs, manage your venues or run the admin panel. Try a demo account with one click.",
);

export default function LoginPage() {
  return (
    <AuthCard
      title="Log in"
      description="Players, turf owners and admins all log in here."
      footer={
        <>
          <p>
            New player?{" "}
            <Link
              href="/register"
              className="font-semibold text-foreground underline hover:text-muted-foreground"
            >
              Create an account
            </Link>
          </p>
          <p>
            Own a turf?{" "}
            <Link
              href="/list-your-venue"
              className="font-semibold text-foreground underline hover:text-muted-foreground"
            >
              Apply to list it
            </Link>
          </p>
        </>
      }
    >
      {/* The form reads ?next= and ?expired= from the URL, so it renders at request time. */}
      <Suspense fallback={<FormSkeleton />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
      <Skeleton className="h-24" />
    </div>
  );
}
