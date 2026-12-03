import { TriangleAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AuthCard } from "../_components/AuthCard";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false },
};

// proxy.ts sends owners and admins here while they still use the temporary
// password from their invite email, and keeps everyone else out.
export default function ChangePasswordPage() {
  return (
    <AuthCard
      title="Set a new password"
      description="Choose your own password to open your account."
    >
      <div className="flex flex-col gap-6">
        <Alert>
          <TriangleAlertIcon />
          <AlertDescription>
            You're using a temporary password. Until you change it, every other
            page stays locked.
          </AlertDescription>
        </Alert>
        <ChangePasswordForm variant="forced" />
      </div>
    </AuthCard>
  );
}
