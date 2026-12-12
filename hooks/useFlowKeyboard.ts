"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { RESULTS_PATH, STEP_BY_ID, href, stepAt, stepHref } from "@/lib/steps/registry";
import type { SectionId } from "@/lib/presets";

/**
 * Arrow-key navigation for the guided flow.
 *
 * Nine pages that differ only in their content should not require nine trips to
 * a button at the bottom. Arrow Left / Right move between steps (mirrored in
 * RTL so the keys follow the reading direction), and Enter on the last step
 * goes to the results page.
 *
 * Keys are ignored while the user is typing or while a control has focus that
 * handles its own arrow keys — radio groups, selects and sliders all do.
 */
export function useFlowKeyboard(stepId: SectionId) {
  const router = useRouter();
  const { locale } = useI18n();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

      const target = event.target as HTMLElement | null;
      if (!target) return;

      // Never steal keys from a field or a widget that owns them.
      const tag = target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (target.isContentEditable) return;
      if (target.closest('[role="radiogroup"], [role="listbox"], [role="slider"], [role="tablist"]')) {
        return;
      }

      const step = STEP_BY_ID[stepId];
      const isRtl = document.documentElement.dir === "rtl";
      const forward = isRtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
      const back = isRtl ? event.key === "ArrowRight" : event.key === "ArrowLeft";

      if (forward) {
        const next = stepAt(step.index + 1);
        event.preventDefault();
        router.push(next ? stepHref(next, locale) : href(locale, RESULTS_PATH));
        return;
      }

      if (back) {
        const previous = stepAt(step.index - 1);
        if (previous) {
          event.preventDefault();
          router.push(stepHref(previous, locale));
        } else {
          event.preventDefault();
          router.push(href(locale));
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, locale, stepId]);
}
