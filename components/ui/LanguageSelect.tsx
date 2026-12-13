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
 * Interface language as a HeroUI select, drawn as a pill.
 *
 * The control is a language *toggle*, not a form field: there are two values,
 * both are short, and the current one is the only thing worth reading at a
 * glance. A rounded rectangle claims otherwise — it reads as an input you have
 * to commit, and at 8.5rem it held a lot of empty corner. A full pill is the
 * same size it needs to be and says "tap to switch".
 *
 * Trigger and popover share one width so the menu lands under the control
 * instead of collapsing into a circle around two short labels. The menu itself
 * is rounded-[100px] on the trigger but a soft panel in the list — a fully
 * round popover would clip its own rows.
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
      <Select.Trigger className="h-9 min-h-9 gap-1.5 rounded-full border border-border px-3 transition-colors hover:border-foreground/30 data-[focus-visible]:ring-2 data-[focus-visible]:ring-accent">
        <Globe
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 text-muted"
        />
        <Select.Value className="text-[13px] font-medium" />
        <Select.Indicator className="size-4" />
      </Select.Trigger>

      <Select.Popover className="w-[8.5rem] min-w-0 rounded-[14px] p-1">
        <ListBox className="gap-1 p-0">
          {OPTIONS.map((option) => (
            <ListBox.Item
              key={option.id}
              id={option.id}
              textValue={option.label}
              /* Fully round rows, matching the pill that opened them. */
              className="min-h-0 rounded-full px-3 py-2 text-[13px] data-[selected=true]:bg-surface-secondary"
            >
              <span
                lang={option.id}
                dir="ltr"
                className="text-[13px] font-medium"
              >
                {option.label}
              </span>
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
