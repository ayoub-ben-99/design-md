"use client";

import { HomeHero } from "@/components/home/HomeHero";
import { StepList } from "@/components/home/StepList";
import { OutputPreview } from "@/components/home/OutputPreview";
import { SectionLabel } from "@/components/home/SectionLabel";
import { useI18n } from "@/context/I18nContext";

/** Home page body: hero, the nine steps, and the real output preview. */
export function HomeContent() {
  const { t } = useI18n();

  return (
    <div className="pb-4">
      <HomeHero />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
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
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { title: t.home.resultHeading, body: t.home.resultBody },
              { title: t.home.fileHeading, body: t.home.fileBody },
            ].map((item) => (
              <div
                key={item.title}
                className="border border-app-border bg-app-surface p-3"
                style={{ borderRadius: "var(--app-radius-panel)" }}
              >
                <dt className="text-[11px] font-bold text-app-text">{item.title}</dt>
                <dd className="mt-1 text-[11px] leading-relaxed text-app-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-app-muted">
        <span>{t.home.badgeMinutes}</span>
        <span aria-hidden="true">·</span>
        <span>{t.home.badgeOffline}</span>
      </p>
    </div>
  );
}
