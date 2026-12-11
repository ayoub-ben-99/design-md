"use client";

import { useCallback } from "react";
import { useDesign } from "@/context/DesignContext";
import { dirForLocale, type Locale } from "@/lib/locale";

/**
 * Changes the interface language, writes it straight to <html> for instant
 * visual feedback, and lets the context persist it (cookie + localStorage).
 */
export function useLocaleSwitch(): (locale: Locale) => void {
  const { dispatch } = useDesign();

  return useCallback(
    (locale: Locale) => {
      dispatch({ type: "setLocale", value: locale });
      document.documentElement.lang = locale;
      document.documentElement.dir = dirForLocale(locale);
    },
    [dispatch],
  );
}
