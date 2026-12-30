import { NextResponse, type NextRequest } from "next/server";

import { auth } from "./auth";

export async function proxy(request: NextRequest) {
  // "/", "/gallery", "/about" and "/contact" on <slug>.ourdomain, or on a hotel's own domain, show its website to anyone.
  const { pathname } = request.nextUrl;
  if (["/", "/gallery", "/about", "/contact"].includes(pathname)) {
    const host = (request.headers.get("host") ?? "").split(":")[0].replace(/^www\./, "");
    const appHost = new URL(process.env.BETTER_AUTH_URL!).hostname.replace(/^www\./, "");
    const isApp =
      host === appHost || host === "localhost" || host.endsWith(".vercel.app") || /^[\d.]+$/.test(host);
    // The app itself has none of the last three, so those fall through to "not found".
    if (isApp) return NextResponse.next();
    const site = host.endsWith(`.${appHost}`) ? host.slice(0, -appHost.length - 1) : host;
    return NextResponse.rewrite(new URL(`/s/${site}${pathname === "/" ? "" : pathname}`, request.url));
  }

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
    "/",
    "/gallery",
    "/about",
    "/contact",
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
