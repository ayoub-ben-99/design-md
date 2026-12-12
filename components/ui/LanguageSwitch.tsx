"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { useLocaleSwitch } from "@/hooks/useLocaleSwitch";
import { cn } from "@/lib/cn";
import { LOCALE_LABELS, LOCALES } from "@/lib/locale";

/**
 * Switches the interface language by navigation. The generated design.md is
 * always English, so this only changes the builder chrome and its direction.
 */
export function LanguageSwitch() {
  const { locale, t } = useI18n();
  const switchLocale = useLocaleSwitch();

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className="inline-flex items-center gap-0.5 rounded-full border border-app-border bg-app-surface p-0.5"
    >
      <Languages
        size={13}
        strokeWidth={1.75}
        aria-hidden="true"
        className="ms-1.5 me-0.5 text-app-muted"
      />
      {LOCALES.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => switchLocale(item)}
          aria-pressed={locale === item}
          lang={item}
          dir="ltr"
          className={cn(
            "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
            locale === item
              ? "bg-app-primary text-app-on-primary"
              : "text-app-muted hover:text-app-text",
          )}
        >
          {LOCALE_LABELS[item]}
        </button>
      ))}
    </div>
  );
}
