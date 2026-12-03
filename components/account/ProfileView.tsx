import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMe } from "@/lib/auth/session";
import { PasswordCard } from "./PasswordCard";
import { PhotoUpload } from "./PhotoUpload";
import { ProfileForm } from "./ProfileForm";

// One profile screen for all three roles (/dashboard/profile, /owner/profile,
// /admin/profile). Reads the session, so each page wraps it in <Suspense>.
export async function ProfileView() {
  const me = await getMe();
  if (!me) redirect("/session-expired");
  const name = me.profile?.name ?? "";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Personal details</CardTitle>
          <CardDescription>
            {me.role === "PLAYER"
              ? "Venues see your name and phone on your bookings."
              : "How players and the Kothay Khelbo team can reach you."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <PhotoUpload name={name} photoUrl={me.profile?.photoUrl ?? null} />
          <ProfileForm
            email={me.email}
            defaultValues={{ name, phone: me.profile?.phone ?? "" }}
          />
        </CardContent>
      </Card>
      <PasswordCard hasPassword={me.hasPassword} isDemo={me.isDemo} />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Skeleton className="h-112 rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
