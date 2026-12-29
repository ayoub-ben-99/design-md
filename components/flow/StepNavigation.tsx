"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { AppButton } from "@/components/ui/AppButton";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { CreatingState } from "@/components/flow/CreatingState";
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
/**
 * How long the creating panel stays up. The document itself is built during the
 * click (`generateDesignMd` is already memoised on every state change); what
 * takes the time is the results route mounting the reader, the formatted view
 * and the download plumbing. Routing straight away throws a blank, seemingly
 * frozen page at the reader. This holds a real, labelled progress panel for as
 * long as that work actually needs, then leaves.
 */
const CREATE_TICK_MS = 90;
const CREATE_TOTAL_MS = 900;
const CREATE_STAGES = 4;

export function StepNavigation({ stepId }: StepNavigationProps) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const step = STEP_BY_ID[stepId];
  const previous = stepAt(step.index - 1);
  const next = stepAt(step.index + 1);
  const isLast = step.index === STEP_COUNT;

  const [creating, setCreating] = useState(false);
  const [progress, setProgress] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      for (const timer of timers.current) clearInterval(timer);
    },
    [],
  );

  const startCreating = () => {
    if (creating) return;
    setCreating(true);
    setProgress(0);
    const resultsHref = href(locale, RESULTS_PATH);

    const started = Date.now();
    const tick = setInterval(() => {
      /* Ease towards 96% and stop: the last 4% belong to the route actually
         being ready, not to a timer pretending it is. */
      const ratio = Math.min(1, (Date.now() - started) / CREATE_TOTAL_MS);
      setProgress(Math.min(96, ratio * 96));
    }, CREATE_TICK_MS);

    const finish = setTimeout(() => {
      setProgress(100);
      router.push(resultsHref);
    }, CREATE_TOTAL_MS);

    /* Both handles are cancelled on unmount: a reader who navigates away
       mid-animation must not be pulled to the results page afterwards. */
    timers.current.push(tick, finish);
  };

  const stage = Math.min(
    CREATE_STAGES - 1,
    Math.floor((progress / 100) * CREATE_STAGES),
  );

  if (creating) {
    return <CreatingState progress={progress} stage={stage} />;
  }

  return (
    <nav
      aria-label={t.steps.progressLabel}
      className="flex flex-wrap items-center gap-2"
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
              className="shrink-0 rtl:-scale-x-100"
            />
          }
        >
          {t.steps.previous}
        </AppLinkButton>
      ) : null}

      <span className="font-mono text-[11.5px] text-muted" dir="ltr">
        {String(step.index).padStart(2, "0")} / {String(STEP_COUNT).padStart(2, "0")}
      </span>

      {isLast ? (
        <AppButton
          variant="primary"
          className="ms-auto"
          onClick={startCreating}
          icon={<Check size={16} strokeWidth={2} aria-hidden="true" />}
        >
          {t.steps.toResults}
        </AppButton>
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
              className="shrink-0 rtl:-scale-x-100"
            />
          }
        >
          {t.steps.next}
        </AppLinkButton>
      )}
    </nav>
  );
}
