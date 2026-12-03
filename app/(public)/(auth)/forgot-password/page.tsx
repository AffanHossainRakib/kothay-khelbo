import { pageMetadata } from "@/lib/metadata";
import { ResetFlow } from "./_components/ResetFlow";

export const metadata = pageMetadata(
  "Reset your password",
  "Get a code by email and choose a new password for your Kothay Khelbo account.",
);

export default function ForgotPasswordPage() {
  return <ResetFlow />;
}
