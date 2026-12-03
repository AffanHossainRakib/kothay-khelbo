"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";

type Props = {
  disabled: boolean;
  onPick: (account: { email: string; password: string }) => void;
};

// One click logs in as a seeded demo account (assignment requirement).
export function DemoLogin({ disabled, onPick }: Props) {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <section
      aria-labelledby="demo-login-title"
      className="flex flex-col gap-3 rounded-lg border border-dashed bg-muted/40 p-4"
    >
      <div className="flex flex-col gap-0.5">
        <h2 id="demo-login-title" className="text-sm font-medium">
          Try a demo account
        </h2>
        <p className="text-xs text-muted-foreground">
          Shared accounts with sample data. Their passwords can't be changed.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {DEMO_ACCOUNTS.map((a) => (
          <Button
            key={a.role}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={`Log in as the demo ${a.label.toLowerCase()}`}
            onClick={() => {
              setPicked(a.role);
              onPick({ email: a.email, password: a.password });
            }}
          >
            {disabled && picked === a.role && (
              <Spinner data-icon="inline-start" />
            )}
            {a.label}
          </Button>
        ))}
      </div>
    </section>
  );
}
