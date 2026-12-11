"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import type { UiStrings } from "@/lib/i18n";

/**
 * Sample copy for the live preview. It follows the design's text direction:
 * RTL designs show Arabic samples, LTR designs show English samples.
 */
export function usePreviewCopy(): UiStrings["preview"] {
  const { state } = useDesign();
  const { samples } = useI18n();
  return state.direction === "rtl" ? samples.rtl : samples.ltr;
}
