"use client";

import { BookOpen, Bot, FileCode2, ShieldCheck } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { Reveal } from "@/components/home/Reveal";

/**
 * What the file is, and why it exists — in plain sentences.
 *
 * The rest of the page shows the thing; this explains it. A visitor who has
 * just played with the controls and watched the wipe still has one question
 * left: "and then what do I do with it?" Four short answers, each anchored to
 * an icon, in the order the question actually occurs to someone.
 *
 * No markdown, no code block, no wall of technical vocabulary — the audience
 * here is a person about to hand a file to an AI agent, not someone already
 * fluent in prompt engineering. The *file* is described by what it does, not by
 * what format it is.
 */
export function ExplainerSection() {
  const { t } = useI18n();

  const points = [
    {
      icon: FileCode2,
      title: t.home.explainWhatTitle,
      body: t.home.explainWhatBody,
    },
    {
      icon: Bot,
      title: t.home.explainAiTitle,
      body: t.home.explainAiBody,
    },
    {
      icon: ShieldCheck,
      title: t.home.explainFixedTitle,
      body: t.home.explainFixedBody,
    },
    {
      icon: BookOpen,
      title: t.home.explainHowTitle,
      body: t.home.explainHowBody,
    },
  ];

  return (
    <section
      aria-labelledby="explain-heading"
      className="border-t border-border pt-10"
    >
      <p
        id="explain-heading"
        className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
      >
        {t.home.explainTitle}
      </p>

      <div className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {points.map(({ icon: Icon, title, body }, index) => (
          <Reveal key={title} delay={index * 0.06} distance={10}>
            <div className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--app-radius-control)] border border-border bg-surface text-muted"
              >
                <Icon size={14} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <h3 className="text-[13px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  {title}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-body">
                  {body}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
