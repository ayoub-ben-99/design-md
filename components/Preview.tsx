"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Monitor } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { MOTION_BY_KEY } from "@/lib/presets";
import { IconButton } from "@/components/ui/IconButton";
import { ColorModeToggle } from "@/components/preview/ColorModeToggle";
import { PreviewStage } from "@/components/preview/PreviewStage";
import { ViewportToggle, type PreviewViewport } from "@/components/preview/ViewportToggle";

/** Everything that changes the preview visuals, as a compact signature. */
function useVisualKey(): string {
  const { state } = useDesign();
  return useMemo(
    () =>
      [
        state.paletteId,
        state.colorMode,
        state.radius,
        state.borderWidth,
        state.spacing,
        state.buttonStyle,
        state.buttonSize,
        state.iconSize,
        state.iconStroke,
        state.shadow,
        state.typeScale,
        state.headlineFont,
        state.bodyFont,
      ].join("|"),
    [state],
  );
}

/** Publishes the sticky header height so the section nav can stack below it. */
function useStickyHeight(ref: React.RefObject<HTMLDivElement | null>): void {
  useEffect(() => {
    const aside = ref.current;
    if (!aside) return;
    const update = () => {
      document.documentElement.style.setProperty(
        "--preview-sticky-height",
        `${aside.getBoundingClientRect().height}px`,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(aside);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--preview-sticky-height");
    };
  }, [ref]);
}

/**
 * Sticky live preview: header controls, viewport switch and the specimen
 * stage. Visual tokens are scoped to the stage element.
 */
export function Preview({ onPrimaryAction }: { onPrimaryAction?: () => void }) {
  const { state } = useDesign();
  const { t } = useI18n();
  const scopeRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");
  const [expanded, setExpanded] = useState(true);
  const visualKey = useVisualKey();

  useStickyHeight(scopeRef);

  useGSAP(
    () => {
      if (!surfaceRef.current || state.motion === "none" || prefersReducedMotion()) return;
      const motion = MOTION_BY_KEY[state.motion];
      const duration = Math.min(Math.max(motion.duration / 1000, 0.15), 0.3);
      const tween = gsap.fromTo(
        surfaceRef.current,
        { opacity: 0.72 },
        { opacity: 1, duration, ease: motion.gsapEase, clearProps: "opacity" },
      );
      return () => {
        tween.kill();
      };
    },
    { scope: scopeRef, dependencies: [visualKey], revertOnUpdate: true },
  );

  return (
    <aside
      ref={scopeRef}
      aria-label={t.preview.ariaLabel}
      className="sticky top-0 z-30 -mx-4 border-b border-app-border bg-app-bg/95 px-4 pt-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:top-6 lg:z-0 lg:rounded-[var(--app-radius-panel)] lg:border lg:px-0 lg:pt-0 lg:shadow-[var(--app-shadow-panel)]"
    >
      <div className="flex items-center justify-between gap-2 py-1.5 lg:px-4 lg:py-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-md bg-app-primary-soft text-app-primary-ink"
          >
            <Monitor size={16} strokeWidth={1.75} />
          </span>
          <div>
            <p className="text-xs font-bold text-app-text">{t.preview.title}</p>
            <p className="text-[10px] text-app-muted">{t.preview.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <ColorModeToggle />
          <ViewportToggle
            value={viewport}
            onChange={setViewport}
            labels={{
              desktop: t.preview.viewDesktop,
              mobile: t.preview.viewMobile,
            }}
          />
          <IconButton
            label={expanded ? t.preview.collapse : t.preview.expand}
            size="sm"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls="preview-surface"
          >
            {expanded ? (
              <EyeOff size={15} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
          </IconButton>
        </div>
      </div>

      {expanded ? (
        <PreviewStage
          viewport={viewport}
          surfaceRef={surfaceRef}
          onPrimaryAction={onPrimaryAction}
        />
      ) : null}
    </aside>
  );
}
