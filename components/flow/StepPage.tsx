"use client";

import type { SectionId } from "@/lib/presets";
import { useI18n } from "@/context/I18nContext";
import { StepHeader } from "@/components/flow/StepHeader";
import { StepProgress } from "@/components/flow/StepProgress";
import { StepNavigation } from "@/components/flow/StepNavigation";
import { MdExcerptPanel } from "@/components/flow/MdExcerptPanel";
import { SectionPicker } from "@/components/flow/SectionPicker";
import { STEP_BY_ID } from "@/lib/steps/registry";

interface StepPageProps {
  stepId: SectionId;
}

/**
 * One step page, in this order: where you are, the live preview, the controls
 * for this step, the result sample of those controls, the real Markdown
 * fragment, then previous/next. Order matters: see the effect before the
 * effort of choosing.
 */
export function StepPage({ stepId }: StepPageProps) {
  const { t } = useI18n();
  const step = STEP_BY_ID[stepId];

  return (
    <div className="pb-4">
      <StepProgress current={step.index} />

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-5">
          <StepHeader stepId={stepId} />

          <section aria-labelledby="controls-heading">
            <h2 id="controls-heading" className="text-[13px] font-bold text-app-text">
              {t.sectionMeta[stepId].title}
            </h2>
            <div className="mt-2">
              <SectionPicker stepId={stepId} />
            </div>
          </section>

          <section aria-labelledby="sample-heading">
            <h2 id="sample-heading" className="text-[13px] font-bold text-app-text">
              {t.sectionMeta[stepId].sample}
            </h2>
            <div className="mt-2">{step.example()}</div>
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-4">
          <MdExcerptPanel stepId={stepId} />
        </aside>
      </div>

      <div className="mt-6">
        <StepNavigation stepId={stepId} />
      </div>
    </div>
  );
}
