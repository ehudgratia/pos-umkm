import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/lib/constants";
import { decodeJwtPayload } from "@/lib/jwt";

const PUBLIC_PATHS = ["/login", "/register"];

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const exp = token ? decodeJwtPayload(token)?.exp : undefined;
  const valid = typeof exp === "number" && exp * 1000 > Date.now();

  if (PUBLIC_PATHS.includes(pathname)) {
    // ?expired=1 berarti backend menolak token: hapus cookie agar tidak terjadi loop redirect.
    if (searchParams.has("expired")) {
      const res = NextResponse.next();
      if (token) res.cookies.delete(AUTH_COOKIE);
      return res;
    }
    if (valid) {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (!valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = token ? "?expired=1" : "";
    const res = NextResponse.redirect(url);
    if (token) res.cookies.delete(AUTH_COOKIE);
    return res;
  }
  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
