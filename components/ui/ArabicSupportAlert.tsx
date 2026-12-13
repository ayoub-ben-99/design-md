"use client";

import { Alert, Chip } from "@heroui/react";
import { TriangleAlert } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { cn } from "@/lib/cn";

interface ArabicSupportAlertProps {
  /** True when the chosen family ships Arabic glyphs. */
  supportsArabic: boolean;
  /** Only warn when the interface itself is Arabic. */
  locale: "ar" | "en";
  className?: string;
}

/**
 * HeroUI's Alert, used when the chosen family cannot render the interface
 * language. It only appears in the Arabic interface — an English reader has no
 * reason to care — and it states the consequence (the browser falls back to a
 * system font) instead of only flagging the font as Latin-only.
 */
export function ArabicSupportAlert({
  supportsArabic,
  locale,
  className,
}: ArabicSupportAlertProps) {
  const { t } = useI18n();
  const copy = t.sections.fonts;
  if (supportsArabic || locale !== "ar") return null;

  return (
    <Alert
      status="warning"
      className={cn(
        "items-center gap-2.5 rounded-[var(--app-radius-control)] border border-warning/35 bg-warning/10 px-3 py-2 shadow-none",
        className,
      )}
    >
      <Alert.Indicator className="p-0 text-warning">
        <TriangleAlert size={15} strokeWidth={2} aria-hidden="true" />
      </Alert.Indicator>
      <Alert.Content className="gap-0.5">
        <Alert.Title className="text-[12px] font-semibold leading-tight text-warning">
          {copy.arabicWarningTitle}
        </Alert.Title>
        <Alert.Description className="text-[11.5px] leading-snug text-muted">
          {copy.arabicWarning}
        </Alert.Description>
      </Alert.Content>
      <Chip
        color="warning"
        size="sm"
        variant="soft"
        className="shrink-0 self-start text-[11.5px] font-semibold"
      >
        {copy.warningBadge}
      </Chip>
    </Alert>
  );
}
