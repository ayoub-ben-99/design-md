"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { resolveDirection } from "@/lib/theme";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { MOTION_BY_KEY } from "@/lib/presets";
import { cardSurface } from "@/components/preview/previewStyles";
import { PreviewBadge } from "@/components/preview/PreviewBadge";

interface PreviewCardProps {
  onOpenDialog: () => void;
}

/** Card sample. A shadow change pulses the card with a short lift. */
export function PreviewCard({ onOpenDialog }: PreviewCardProps) {
  const { state } = useDesign();
  const { locale } = useI18n();
  const c = usePreviewCopy();
  const motion = MOTION_BY_KEY[state.motion];
  const iconProps = { size: state.iconSize, strokeWidth: state.iconStroke };
  // The arrow points along the design's reading direction.
  const Arrow =
    resolveDirection(state.direction, locale) === "rtl" ? ArrowLeft : ArrowRight;
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!scope.current || state.motion === "none" || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        scope.current,
        { y: 3 },
        {
          y: 0,
          duration: Math.min(Math.max(motion.duration / 1000, 0.15), 0.35),
          ease: motion.gsapEase,
          clearProps: "transform",
        },
      );
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [state.shadow], revertOnUpdate: true },
  );

  return (
    <article ref={scope} style={cardSurface} aria-label={c.cardAria}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <PreviewBadge>{c.badgeNew}</PreviewBadge>
            <h4
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "var(--text-lg)",
                fontWeight: 600,
                lineHeight: "var(--leading-snug)",
                marginTop: 8,
              }}
            >
              {c.cardTitle}
            </h4>
          </div>
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--color-primary-soft)",
              color: "var(--color-primary)",
            }}
          >
            <Sparkles {...iconProps} />
          </span>
        </div>
        <p
          style={{
            color: "var(--color-muted)",
            fontSize: "var(--text-sm)",
            lineHeight: "var(--leading-normal)",
            marginTop: 6,
          }}
        >
          {c.cardBody}
        </p>
        <footer className="mt-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <PreviewBadge tone="success">{c.badgeDone}</PreviewBadge>
            <PreviewBadge tone="error">{c.badgeError}</PreviewBadge>
          </div>
          <button
            type="button"
            onClick={onOpenDialog}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            style={{
              color: "var(--color-primary)",
              fontSize: "var(--text-xs)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {c.openDialog}
            <Arrow {...iconProps} aria-hidden="true" />
          </button>
      </footer>
    </article>
  );
}
