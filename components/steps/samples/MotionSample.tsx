"use client";

import { useCallback, useRef, useState } from "react";
import { Play } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { MOTION_BY_KEY } from "@/lib/presets";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

const CHIPS = [0, 1, 2] as const;

/**
 * Result sample for the motion step: three chips that actually move with the
 * chosen duration and easing, so the level is felt rather than described.
 */
export function MotionSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const motion = MOTION_BY_KEY[state.motion];
  const scope = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  const canAnimate = motion.duration > 0 && !prefersReducedMotion();

  useGSAP(
    () => {
      if (!canAnimate || !scope.current) return;
      const chips = scope.current.querySelectorAll<HTMLElement>("[data-chip]");
      const tween = gsap.fromTo(
        chips,
        { xPercent: 0, rotate: 0 },
        {
          xPercent: 0,
          x: motion.distance,
          rotate: 0,
          duration: motion.duration / 1000,
          ease: motion.ease,
          stagger: motion.stagger,
          repeat: 1,
          yoyo: true,
          onRepeat: () => {
            gsap.set(chips, { x: 0 });
          },
        },
      );
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [round, state.motion], revertOnUpdate: true },
  );

  const replay = useCallback(() => setRound((value) => value + 1), []);

  return (
    <SampleFrame
      label={t.steps.sampleMotion}
      token={`${motion.duration}ms · ${motion.gsapEase}`}
    >
      <SampleCanvas>
        <div ref={scope} className="flex flex-col gap-2">
          {CHIPS.map((chip) => (
            <span
              key={chip}
              data-chip
              className="block h-2"
              style={{
                width: `${64 - chip * 12}%`,
                backgroundColor: "var(--color-primary)",
                opacity: 1 - chip * 0.22,
                borderRadius: "var(--radius-pill)",
                transition: "none",
              }}
            />
          ))}
        </div>

        <div
          className="mt-3 flex items-center justify-between gap-2"
          style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-2)" }}
        >
          <code dir="ltr" className="font-mono text-[10px]" style={{ color: "var(--color-muted)" }}>
            {motion.ease}
          </code>
          <button
            type="button"
            onClick={replay}
            disabled={motion.duration === 0}
            className="inline-flex items-center gap-1 text-[11px] font-semibold disabled:opacity-40"
            style={{ color: "var(--color-primary)" }}
          >
            <Play size={12} strokeWidth={2} aria-hidden="true" />
            {t.steps.replay}
          </button>
        </div>
      </SampleCanvas>
    </SampleFrame>
  );
}
