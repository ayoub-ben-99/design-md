"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "@/lib/locale";

interface PreviewLanguageContextValue {
  /** The language the example copy is written in. */
  lang: Locale;
  setLang: (lang: Locale) => void;
  /**
   * Whether the reader has chosen a language for the example themselves. When
   * false the example simply mirrors the interface language, so an Arabic
   * reader gets an Arabic example without configuring anything.
   */
  pinned: boolean;
  reset: () => void;
}

const PreviewLanguageContext =
  createContext<PreviewLanguageContextValue | null>(null);

const STORAGE_KEY = "design-md.preview-language";

/**
 * Example-only language switch.
 *
 * The *interface* language and the *example* language are two different
 * questions: a designer writing an English interface may still want to judge a
 * typeface on Arabic copy. This context therefore never touches the locale in
 * the URL — it only changes which sample strings the preview renders.
 */
export function PreviewLanguageProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const [pinned, setPinned] = useState<Locale | null>(null);

  /* Restore a pinned choice from a previous visit. The URL still owns the
     interface language; only the example remembers. */
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "ar" || stored === "en") setPinned(stored);
    } catch {
      /* A blocked localStorage just means the choice is session-only. */
    }
  }, []);

  const value = useMemo<PreviewLanguageContextValue>(
    () => ({
      lang: pinned ?? locale,
      setLang: (next) => {
        setPinned(next);
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          /* Ignore: the switch still works for this session. */
        }
      },
      pinned: pinned !== null,
      reset: () => {
        setPinned(null);
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* Ignore. */
        }
      },
    }),
    [pinned, locale],
  );

  return (
    <PreviewLanguageContext.Provider value={value}>
      {children}
    </PreviewLanguageContext.Provider>
  );
}

export function usePreviewLanguage(): PreviewLanguageContextValue {
  const context = useContext(PreviewLanguageContext);
  if (!context) {
    throw new Error(
      "usePreviewLanguage must be used inside <PreviewLanguageProvider>.",
    );
  }
  return context;
}
