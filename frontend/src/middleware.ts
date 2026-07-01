/* ============================================
   Osio Restaurant — Next.js Middleware
   Protects /admin routes (except /admin/login)
   ============================================ */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect admin routes (except login)
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    // Check for token in cookies (set by client-side on login)
    const token = request.cookies.get("osio_auth_token")?.value;

    if (!token) {
      // Redirect to login
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
