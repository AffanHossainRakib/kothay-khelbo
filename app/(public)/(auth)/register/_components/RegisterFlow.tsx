"use client";

import Link from "next/link";
import { useState } from "react";
import type { RegisterInput } from "@/lib/schemas/auth";
import { AuthCard } from "../../_components/AuthCard";
import { DetailsStep } from "./DetailsStep";
import { VerifyStep } from "./VerifyStep";

const STEPS = ["Your details", "Verify email"];

// Two steps on one page. The details stay in state, so "Change details" goes
// back with everything filled in, and "Resend code" can register again.
export function RegisterFlow() {
  const [details, setDetails] = useState<RegisterInput | null>(null);
  const [draft, setDraft] = useState<RegisterInput | undefined>();

  if (details) {
    return (
      <AuthCard
        title="Check your email"
        description={
          <>
            We sent a 6-digit code to{" "}
            <span className="font-medium break-all text-foreground">
              {details.email}
            </span>
            . It expires in 10 minutes.
          </>
        }
        steps={{ labels: STEPS, current: 1 }}
      >
        <VerifyStep
          details={details}
          onBack={() => {
            setDraft(details);
            setDetails(null);
          }}
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create a player account"
      description="Turf owners don't sign up here: they apply to list their venue."
      steps={{ labels: STEPS, current: 0 }}
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-foreground underline hover:text-muted-foreground"
          >
            Log in
          </Link>
        </p>
      }
    >
      <DetailsStep defaultValues={draft} onSent={setDetails} />
    </AuthCard>
  );
}
