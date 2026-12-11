import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE, LOCALE_HEADER } from "@/lib/locale";

/**
 * Picks the interface language once per visit and remembers it in a cookie so
 * the server-rendered <html lang dir> matches the client UI on later requests.
 */
export function middleware(request: NextRequest) {
  const cookieValue = request.cookies.get(LOCALE_COOKIE)?.value;
  const headerValue = request.headers.get("x-dmb-locale");

  const existing = isLocale(cookieValue)
    ? cookieValue
    : isLocale(headerValue)
      ? headerValue
      : null;

  if (existing) {
    const headers = new Headers(request.headers);
    headers.set(LOCALE_HEADER, existing);
    const response = NextResponse.next({ request: { headers } });
    response.cookies.set(LOCALE_COOKIE, existing, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  const acceptLanguage = request.headers.get("accept-language") ?? "";
  const locale = /(^|,|;)\s*ar/i.test(acceptLanguage)
    ? "ar"
    : /(^|,|;)\s*en/i.test(acceptLanguage)
      ? "en"
      : "ar";

  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);
  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|apple-icon.svg|favicon.ico).*)"],
};
