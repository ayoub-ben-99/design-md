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
 * Interface language as a HeroUI select. The trigger and the menu share the
 * same fixed width so the popover lines up with the control instead of
 * collapsing into a circle around two short labels.
 */
export function LanguageSelect() {
  const { locale, t } = useI18n();
  const switchLocale = useLocaleSwitch();

  return (
    <Select
      aria-label={t.language.label}
      className="w-[8.5rem] shrink-0"
      selectedKey={locale}
      onSelectionChange={(key) => {
        if (typeof key === "string") switchLocale(key as Locale);
      }}
    >
      <Select.Trigger className="h-9 min-h-9 gap-1.5 rounded-[var(--radius-item)] border border-border pe-2 ps-2.5 transition-colors hover:border-foreground/30">
        <Globe size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-muted" />
        <Select.Value className="text-[13px] font-medium" />
        <Select.Indicator className="size-4" />
      </Select.Trigger>

      <Select.Popover className="w-[8.5rem] min-w-0 p-1">
        <ListBox className="gap-0.5 p-0">
          {OPTIONS.map((option) => (
            <ListBox.Item
              key={option.id}
              id={option.id}
              textValue={option.label}
              className="min-h-0 px-2 py-2 text-[13px]"
            >
              <span lang={option.id} dir="ltr" className="text-[13px] font-medium">
                {option.label}
              </span>
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
