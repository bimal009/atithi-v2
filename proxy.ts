import { NextResponse, type NextRequest } from "next/server";

import { auth } from "./auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return NextResponse.redirect(new URL("/login", request.url));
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
  ],
};
