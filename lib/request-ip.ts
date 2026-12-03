import { headers } from "next/headers";

// The visitor's IP as Vercel (or `next dev`) received it. Server Actions and
// authFetch pass it to the API as x-client-ip, so the API's rate limits count
// each visitor separately instead of counting this server's one IP for everyone.
// (The API only trusts it together with x-internal-secret, see lib/api.ts.)
export async function clientIpHeaders(): Promise<Record<string, string>> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  return ip ? { "x-client-ip": ip } : {};
}
