import { NextResponse, type NextRequest } from "next/server";

import { auth } from "./auth";

export async function proxy(request: NextRequest) {
  const isAdminPage = request.nextUrl.pathname.startsWith("/a/admin");
  const session = await auth.api.getSession({
    headers: request.headers,
    // The cookie can be 5 minutes old, so the role is read again for admin pages.
    query: { disableCookieCache: isAdminPage },
  });
  if (!session) return NextResponse.redirect(new URL("/login", request.url));
  if (isAdminPage && session.user.role !== "admin") {
    return NextResponse.redirect(new URL("/overview", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/overview",
    "/properties/:path*",
    "/reservations",
    "/calendar",
    "/inbox",
    "/analytics",
    "/organization/:path*",
    "/account/:path*",
    "/onboarding/:path*",
    "/plan-expired",
    "/a/admin/:path*",
  ],
};
