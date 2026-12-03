import { pageMetadata } from "@/lib/metadata";
import { RegisterFlow } from "./_components/RegisterFlow";

export const metadata = pageMetadata(
  "Create a player account",
  "Sign up with your email or Google to book turfs and courts across Dhaka.",
);

export default function RegisterPage() {
  return <RegisterFlow />;
}
