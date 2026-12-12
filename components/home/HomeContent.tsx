"use client";

import { HomeHero } from "@/components/home/HomeHero";
import { StepList } from "@/components/home/StepList";
import { OutputPreview } from "@/components/home/OutputPreview";
import { SectionLabel } from "@/components/home/SectionLabel";
import { useI18n } from "@/context/I18nContext";

/**
 * Home body. Two blocks only: the statement, then proof — the steps you will
 * take on one side, the real file they produce on the other.
 */
export function HomeContent() {
  const { t } = useI18n();

  return (
    <div className="pb-10">
      <HomeHero />

      <div className="mt-14 grid gap-8 lg:mt-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-10">
        <section aria-labelledby="steps-heading">
          <SectionLabel id="steps-heading" text={t.home.stepsTitle} hint={t.home.stepsHint} />
          <div className="mt-3">
            <StepList />
          </div>
        </section>

        <section aria-labelledby="output-heading">
          <SectionLabel
            id="output-heading"
            text={t.home.exampleTitle}
            hint={t.home.exampleHint}
          />
          <div className="mt-3">
            <OutputPreview />
          </div>
        </section>
      </div>
    </div>
  );
}
