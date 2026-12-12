import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  localizePath,
  type Locale,
} from "@/lib/locale";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Chooses the first visit's language: cookie, then Accept-Language, then ar. */
function preferredLocale(request: NextRequest): Locale {
  const fromCookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;

  const acceptLanguage = request.headers.get("accept-language") ?? "";
  for (const part of acceptLanguage.split(",")) {
    const tag = part.split(";")[0]?.trim().toLowerCase() ?? "";
    if (tag.startsWith("ar")) return "ar";
    if (tag.startsWith("en")) return "en";
  }
  return DEFAULT_LOCALE;
}

/**
 * Locale routing. The language is part of the URL, so every page has a real
 * prerendered Arabic and English version:
 *
 * - `/` redirects to the preferred locale (`/ar` or `/en`).
 * - `/fonts`-style paths without a locale are redirected under the preferred
 *   locale, so old links keep working.
 * - Unknown first segments are passed through untouched (404 handling).
 *
 * Visiting `/xx` while the cookie says `yy` does not redirect: the URL is the
 * source of truth for the language, and the cookie only picks a default.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const segments = pathname.split("/");
  const first = segments[1] ?? "";

  // Already localized: remember the choice, then serve as-is.
  if (isLocale(first)) {
    const response = NextResponse.next();
    if (request.cookies.get(LOCALE_COOKIE)?.value !== first) {
      response.cookies.set(LOCALE_COOKIE, first, {
        path: "/",
        maxAge: COOKIE_MAX_AGE,
        sameSite: "lax",
      });
    }
    return response;
  }

  // A locale-free path: send it to the localized equivalent.
  // Only GET/HEAD navigations are redirected; other methods pass through.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const locale = preferredLocale(request);
  const target = new URL(localizePath(pathname + search, locale), request.url);
  const response = NextResponse.redirect(target);
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  /**
   * Everything except Next internals, static files and metadata routes that
   * must stay at the site root (robots, sitemap, icons, OG image).
   */
  matcher: [
    /*
     * Icons are listed by *shape*, not by exact filename: Next hashes these
     * routes (`/icon.svg?9d45…`, `/apple-icon.png?502e…`) and a rename of the
     * file would silently start redirecting the icon to a locale page — which
     * looks like a broken favicon, not like a routing bug.
     */
    "/((?!_next/static|_next/image|favicon.ico|icon\\.(?:svg|png)|apple-icon\\.(?:svg|png|jpg|jpeg)|opengraph-image|robots.txt|sitemap.xml|manifest.webmanifest).*)",
  ],
};
