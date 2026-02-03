import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const sessionId = request.cookies.get("session_id")?.value;

  const protectedPaths = ["/admin", "/matches"]; // add matches page
  const isProtected = protectedPaths.includes(request.nextUrl.pathname);

  if (isProtected && !sessionId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/matches"], // ensure matches route is protected
};
