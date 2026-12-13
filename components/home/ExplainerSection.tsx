"use client";

import { BookOpen, Bot, FileCode2, ShieldCheck } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { Reveal } from "@/components/home/Reveal";

/**
 * What the file is, and why an agent follows it.
 *
 * This block used to be a 10px mono eyebrow over four 13px rows — the smallest
 * text on the page introducing its most important idea, with nothing to look
 * at. It is now a real section: a heading at body scale, a lead paragraph, and
 * four numbered columns. The numbers are the argument, in order — what the
 * file is, what an agent does with it, why the values are exact, and why one
 * file is enough. A reader who only skims gets the sequence; a reader who
 * stops gets the detail.
 *
 * Still no markdown syntax, no code fence, no prompt-engineering vocabulary.
 * The audience is someone about to hand a file to an agent, not someone who
 * already knows what a design token is.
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
    <section aria-labelledby="explain-heading">
      <Reveal>
        <div className="max-w-[44rem]">
          <h2
            id="explain-heading"
            className="text-[clamp(1.35rem,2.4vw,1.75rem)] font-semibold leading-tight tracking-[-0.03em] text-foreground"
          >
            {t.home.explainTitle}
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-body">
            {t.home.explainLead}
          </p>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2">
        {points.map(({ icon: Icon, title, body }, index) => (
          <Reveal key={title} delay={index * 0.06} distance={10}>
            <div className="group flex gap-4">
              {/*
               * A numeral, not a rounded icon tile. Four identical icon
               * squares is the shape of every generated landing page; a
               * number in the display face reads as a sequence and lets the
               * icon sit quietly beside the heading where it belongs.
               */}
              <div className="flex shrink-0 flex-col items-center gap-2">
                <span
                  className="font-mono text-[11px] leading-none text-muted"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors group-hover:border-accent group-hover:text-accent"
                >
                  <Icon size={15} strokeWidth={1.7} />
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  {title}
                </h3>
                <p className="mt-1.5 max-w-[34rem] text-[13px] leading-relaxed text-body">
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
