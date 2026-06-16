import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROUTE_ROLES: Record<string, string> = {
  "/admin": "admin",
  "/giang-vien": "lecturer",
  "/hoc-vien": "student",
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const protectedPrefix = Object.keys(ROUTE_ROLES).find(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!protectedPrefix) {
    return NextResponse.next();
  }

  const requiredRole = ROUTE_ROLES[protectedPrefix];
  const token = request.cookies.get("lms_access_token")?.value;
  const role = request.cookies.get("lms_role")?.value;

  if (!token || !role) {
    const loginUrl = new URL("/dang-nhap", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (role !== requiredRole) {
    const homeByRole: Record<string, string> = {
      admin: "/admin",
      lecturer: "/giang-vien",
      student: "/hoc-vien",
    };
    return NextResponse.redirect(new URL(homeByRole[role] ?? "/dang-nhap", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/giang-vien/:path*", "/hoc-vien/:path*"],
};
