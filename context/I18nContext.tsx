"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UiStrings } from "@/lib/i18n";
import { type Locale, dirForLocale } from "@/lib/locale";

interface I18nContextValue {
  locale: Locale;
  t: UiStrings;
  /**
   * Preview sample copy for both text directions. The specimen content follows
   * `DesignState.direction`, not the interface language, so an RTL design shows
   * Arabic samples and an LTR design shows English ones.
   */
  samples: {
    rtl: UiStrings["preview"];
    ltr: UiStrings["preview"];
  };
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  locale: Locale;
  dictionary: UiStrings;
  samples: {
    rtl: UiStrings["preview"];
    ltr: UiStrings["preview"];
  };
  children: ReactNode;
}

/**
 * Makes the active dictionary available to client components without passing
 * every string down as a prop.
 */
export function I18nProvider({
  locale,
  dictionary,
  samples,
  children,
}: I18nProviderProps) {
  return (
    <I18nContext.Provider value={{ locale, t: dictionary, samples }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside <I18nProvider>.");
  }
  return context;
}

export { dirForLocale };
