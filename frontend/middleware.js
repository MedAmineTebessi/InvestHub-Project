// middleware.ts
import { NextResponse } from "next/server";

export function middleware(request) {
  console.log("Cookies received in middleware:", request.cookies);

  const token = request.cookies.get("api_token");

  console.log(token);

  if (!token) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard"],
};
