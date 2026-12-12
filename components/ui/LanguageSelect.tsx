"use client";

import { Globe } from "lucide-react";
import { ListBox, Select } from "@heroui/react";
import { useI18n } from "@/context/I18nContext";
import { useLocaleSwitch } from "@/hooks/useLocaleSwitch";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/lib/locale";

interface LanguageOption {
  id: string;
  label: string;
}

const OPTIONS: LanguageOption[] = LOCALES.map((locale) => ({
  id: locale,
  label: LOCALE_LABELS[locale],
}));

/**
 * Interface language, as a real HeroUI select rather than a segmented toggle.
 * Choosing an option navigates to the same page in the other locale, because
 * the language is part of the URL.
 */
export function LanguageSelect() {
  const { locale, t } = useI18n();
  const switchLocale = useLocaleSwitch();

  return (
    <Select
      aria-label={t.language.label}
      className="w-[7.5rem]"
      selectedKey={locale}
      onSelectionChange={(key) => {
        if (typeof key === "string") switchLocale(key as Locale);
      }}
    >
      <Select.Trigger className="h-9 rounded-[var(--app-radius-control)] pe-2 ps-2.5">
        <Globe size={13} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-muted" />
        <Select.Value className="text-xs font-medium" />
        <Select.Indicator />
      </Select.Trigger>
      {/* Compact popover: Framer menus are dense, so the two options sit tight
          under the trigger instead of stretching to the full list-box height. */}
      <Select.Popover className="w-[7.5rem] min-w-0 p-1">
        <ListBox className="gap-0.5 p-0">
          {OPTIONS.map((option) => (
            <ListBox.Item
              key={option.id}
              id={option.id}
              textValue={option.label}
              className="min-h-0 rounded-[6px] px-2 py-1.5 text-[12px]"
            >
              <span lang={option.id} dir="ltr" className="text-xs font-medium">
                {option.label}
              </span>
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
