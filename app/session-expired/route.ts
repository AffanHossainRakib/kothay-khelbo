import { type NextRequest, NextResponse } from "next/server";
import { safeNext } from "@/lib/auth/routes";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/auth/token";

// Where pages and the browser go when the API rejects a token that still looks
// valid (password changed elsewhere, account deleted). Clearing the cookies
// here stops proxy.ts from bouncing between /login and the user's area.
export function GET(request: NextRequest) {
  const url = new URL("/login", request.url);
  url.searchParams.set("expired", "1");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (next) url.searchParams.set("next", next);

  const response = NextResponse.redirect(url);
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
  return response;
}
