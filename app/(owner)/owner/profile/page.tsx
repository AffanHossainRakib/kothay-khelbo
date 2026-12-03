import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileSkeleton, ProfileView } from "@/components/account/ProfileView";
import { PageHeader } from "@/components/shared/PageHeader";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Profile"
        description="Your photo, contact details and password."
      />
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileView />
      </Suspense>
    </div>
  );
}
