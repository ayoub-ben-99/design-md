"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LOCALE_COOKIE, localizePath, type Locale } from "@/lib/locale";

/**
 * Switches the interface language by navigating to the same page in the other
 * locale (`/ar/step/fonts` → `/en/step/fonts`). Because the language is part of
 * the URL, the server renders the full translation immediately instead of
 * waiting for a client-side dictionary swap.
 */
export function useLocaleSwitch(): (locale: Locale) => void {
  const router = useRouter();
  const pathname = usePathname();

  return useCallback(
    (locale: Locale) => {
      try {
        document.cookie = `${LOCALE_COOKIE}=${locale};path=/;max-age=${
          60 * 60 * 24 * 365
        };samesite=lax`;
      } catch {
        /* Cookies can be blocked; the navigation itself still switches language. */
      }
      router.push(localizePath(pathname || "/", locale));
    },
    [router, pathname],
  );
}
