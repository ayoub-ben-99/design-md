"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewLanguage } from "@/context/PreviewLanguageContext";
import type { UiStrings } from "@/lib/i18n";
import { resolveDirection } from "@/lib/theme";

/**
 * Sample copy for the preview, and the direction it should be laid out in.
 *
 * Two things drive it:
 *  - the **language of the example**, which defaults to the interface language
 *    and can be switched by the small icon on the preview toolbar;
 *  - the design's **text direction**. An explicit RTL/LTR setting wins for an
 *    English example, but when the design follows the site default the example
 *    simply matches its own language.
 *
 * Changing this only changes the copy inside the sample. It never changes the
 * builder's own language or direction.
 */
export function usePreviewCopy(): UiStrings["preview"] {
  const { samples } = useI18n();
  return usePreviewLanguage().lang === "ar" ? samples.rtl : samples.ltr;
}

/** The direction the example itself should be rendered in. */
export function usePreviewDirection(): "rtl" | "ltr" {
  const { state } = useDesign();
  const { lang } = usePreviewLanguage();
  const { locale } = useI18n();
  /* An explicit direction is the designer's decision and applies to the
     example too; `auto` means "mirror the language", and for the example that
     language is the example's own. */
  if (state.direction !== "auto")
    return resolveDirection(state.direction, locale);
  return lang === "ar" ? "rtl" : "ltr";
}
