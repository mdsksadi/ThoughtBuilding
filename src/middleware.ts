import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Lightweight middleware for locale cookie defaulting and basic protected-route gating.
// Full auth checks happen server-side in layouts/pages.
const PROTECTED_PREFIXES = ["/dashboard", "/admin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  // Set default locale cookie if missing
  if (!request.cookies.get("NEXT_LOCALE")) {
    const accept = request.headers.get("accept-language") || "";
    const preferred = accept.toLowerCase().startsWith("bn") ? "bn" : "en";
    response.cookies.set("NEXT_LOCALE", preferred, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  // Soft gate: if no auth session cookie, redirect to sign-in for protected routes.
  // (Auth.js/NextAuth cookie names vary by env; check common ones.)
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isProtected) {
    const hasSession =
      request.cookies.has("authjs.session-token") ||
      request.cookies.has("__Secure-authjs.session-token") ||
      request.cookies.has("next-auth.session-token") ||
      request.cookies.has("__Secure-next-auth.session-token");
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/sign-in";
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads/|.*\\..*).*)"],
};
