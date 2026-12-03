import { getMe } from "@/lib/auth/session";
import { AccountDropdown } from "./AccountDropdown";

// Reads the session cookie, so it always sits inside <Suspense> (Cache
// Components); the fallback is the visitor menu. Visitors without a cookie
// cost no API call.
export async function AccountMenu() {
  const me = await getMe();

  return (
    <AccountDropdown
      user={
        me && {
          name: me.profile?.name ?? me.email,
          email: me.email,
          role: me.role,
          photoUrl: me.profile?.photoUrl ?? null,
        }
      }
    />
  );
}
