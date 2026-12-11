"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Monitor, Smartphone } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { MOTION_BY_KEY } from "@/lib/presets";
import { PreviewSpecimen } from "@/components/preview/PreviewSpecimen";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";

type Viewport = "desktop" | "mobile";

const VIEWPORT_WIDTH: Record<Viewport, string> = {
  desktop: "100%",
  mobile: "380px",
};

/**
 * Sticky live preview. The generated design tokens are written directly on the
 * preview surface as CSS variables, so they cannot leak into the builder UI.
 */
export function Preview({ onPrimaryAction }: { onPrimaryAction?: () => void }) {
  const { state, varsStyle } = useDesign();
  const scopeRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [expanded, setExpanded] = useState(true);

  // A compact signature of everything that changes the preview visuals.
  const visualKey = useMemo(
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

  // Publish the sticky header height so the section nav can stack below it.
  useEffect(() => {
    const aside = scopeRef.current;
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
  }, []);

  useGSAP(
    () => {
      if (!surfaceRef.current || state.motion === "none" || prefersReducedMotion()) return;
      const motion = MOTION_BY_KEY[state.motion];
      const duration = Math.min(Math.max(motion.duration / 1000, 0.15), 0.3);
      const tween = gsap.fromTo(
        surfaceRef.current,
        { opacity: 0.72 },
        {
          opacity: 1,
          duration,
          ease: motion.gsapEase,
          clearProps: "opacity",
        },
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
      aria-label="المعاينة الحية"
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
            <p className="text-xs font-bold text-app-text">المعاينة الحية</p>
            <p className="text-[10px] text-app-muted">تتغير فورا مع كل اختيار</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1 rounded-[var(--app-radius-control)] border border-app-border bg-app-surface p-0.5 sm:flex">
            <button
              type="button"
              aria-label="معاينة سطح المكتب"
              aria-pressed={viewport === "desktop"}
              onClick={() => setViewport("desktop")}
              className={cn(
                "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors",
                viewport === "desktop"
                  ? "bg-app-primary text-app-on-primary"
                  : "text-app-muted hover:text-app-text",
              )}
            >
              <Monitor size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="معاينة الهاتف"
              aria-pressed={viewport === "mobile"}
              onClick={() => setViewport("mobile")}
              className={cn(
                "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors",
                viewport === "mobile"
                  ? "bg-app-primary text-app-on-primary"
                  : "text-app-muted hover:text-app-text",
              )}
            >
              <Smartphone size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <IconButton
            label={expanded ? "طوي المعاينة" : "توسيع المعاينة"}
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
        <div className="max-h-[52vh] overflow-y-auto px-3 pb-3 scrollbar-slim sm:max-h-[56vh] lg:max-h-[calc(100dvh-10rem)] lg:px-4 lg:pb-4">
          <div
            className="mx-auto w-full overflow-hidden border border-app-border dot-grid"
            style={{
              maxWidth: VIEWPORT_WIDTH[viewport],
              borderRadius: "calc(var(--app-radius-panel) - 4px)",
              transition: "max-width 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <div
              id="preview-surface"
              ref={surfaceRef}
              dir={state.direction}
              lang="ar"
              className="w-full"
              style={{
                ...varsStyle,
                backgroundColor: "var(--color-background)",
                color: "var(--color-text)",
                fontFamily: "var(--font-body)",
              }}
            >
              <PreviewSpecimen onPrimaryAction={onPrimaryAction} />
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
