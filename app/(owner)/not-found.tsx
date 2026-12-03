import { NotFoundMessage } from "@/components/shared/NotFoundMessage";

// A venue of the owner that doesn't exist. This area's layout already has the
// header, so only the message is shown.
export default function NotFound() {
  return <NotFoundMessage />;
}
