import { NextResponse, type NextRequest } from "next/server";

const TOKEN_COOKIE = "pf_token";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = request.cookies.has(TOKEN_COOKIE);

  // Not logged in: every page except /login goes to /login
  if (!hasToken && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Already logged in: /login goes to the dashboard
  if (hasToken && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};