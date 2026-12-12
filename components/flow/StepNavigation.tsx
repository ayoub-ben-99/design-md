"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import {
  LAST_STEP,
  RESULTS_PATH,
  STEP_BY_ID,
  STEP_COUNT,
  href,
  stepAt,
  stepHref,
} from "@/lib/steps/registry";
import type { SectionId } from "@/lib/presets";

interface StepNavigationProps {
  stepId: SectionId;
}

/**
 * Previous / next footer. The last step points at the results page and gets a
 * distinct primary button, matching the "design.md" call to action on home.
 */
export function StepNavigation({ stepId }: StepNavigationProps) {
  const { t, locale } = useI18n();
  const step = STEP_BY_ID[stepId];
  const previous = stepAt(step.index - 1);
  const next = stepAt(step.index + 1);
  const isLast = step.index === STEP_COUNT;

  return (
    <nav
      aria-label={t.steps.progressLabel}
      className="flex flex-wrap items-center gap-2 border-t border-app-border pt-3"
    >
      {previous ? (
        <AppLinkButton
          href={stepHref(previous, locale)}
          variant="secondary"
          icon={
            <ArrowLeft
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="rtl:-scale-x-100"
            />
          }
        >
          {t.steps.previous}
        </AppLinkButton>
      ) : null}

      <span className="font-mono text-[11px] text-app-muted" dir="ltr">
        {String(step.index).padStart(2, "0")} / {String(STEP_COUNT).padStart(2, "0")}
      </span>

      {isLast ? (
        <AppLinkButton
          href={href(locale, RESULTS_PATH)}
          variant="primary"
          className="ms-auto"
          icon={<Check size={16} strokeWidth={2} aria-hidden="true" />}
        >
          {t.steps.toResults}
        </AppLinkButton>
      ) : (
        <AppLinkButton
          href={stepHref(next ?? LAST_STEP, locale)}
          variant="primary"
          className="ms-auto"
          iconAfter={
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="rtl:-scale-x-100"
            />
          }
        >
          {t.steps.next}
        </AppLinkButton>
      )}
    </nav>
  );
}
