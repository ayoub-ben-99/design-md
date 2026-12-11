"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { MOTION_BY_KEY } from "@/lib/presets";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { useDesignActions } from "@/hooks/useDesignActions";
import { BuilderHeader } from "@/components/BuilderHeader";
import { OptionPanel } from "@/components/OptionPanel";
import { Preview } from "@/components/Preview";
import { MdPreview } from "@/components/MdPreview";
import { DownloadBar } from "@/components/DownloadBar";
import { Toast } from "@/components/ui/Toast";

/**
 * Builder layout: the preview sticks on top of small screens and sits in the
 * side column on large screens, while the option panel scrolls underneath.
 */
export function BuilderShell() {
  const { state } = useDesign();
  const { t } = useI18n();
  const actions = useDesignActions();
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (state.motion === "none" || !scope.current || prefersReducedMotion()) return;
      const title = scope.current.querySelector<HTMLElement>("[data-hero-title]");
      const items = Array.from(
        scope.current.querySelectorAll<HTMLElement>("[data-reveal]"),
      );
      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
      if (title) {
        timeline.from(title, { y: 12, opacity: 0, duration: 0.4, clearProps: "transform,opacity" });
      }
      if (items.length > 0) {
        timeline.from(
          items,
          {
            y: 14,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.1",
        );
      }
      return () => {
        timeline.kill();
      };
    },
    { scope, dependencies: [state.motion], revertOnUpdate: true },
  );

  return (
    <div className="relative mx-auto w-full max-w-[1500px] px-4 pb-2 sm:px-6">
      <div className="py-4 lg:py-6">
        <BuilderHeader />
      </div>

      <div
        ref={scope}
        className="flex flex-col gap-4 pb-4 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"
      >
        <div className="contents lg:order-2 lg:block lg:min-w-0">
          <Preview onPrimaryAction={actions.downloadMd} />
        </div>
        <div className="min-w-0 lg:order-1">
          <main>
            <OptionPanel />
            <div className="mt-3">
              <MdPreview actions={actions} />
            </div>
          </main>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1 text-[11px] text-app-muted">
        <span>{t.footer.tagline}</span>
        <span className="font-mono" dir="ltr">
          {t.footer.motionPrefix} {MOTION_BY_KEY[state.motion].duration}ms ·{" "}
          {t.footer.easePrefix} {MOTION_BY_KEY[state.motion].gsapEase}
        </span>
      </footer>

      <DownloadBar actions={actions} />
      <Toast feedback={actions.feedback} />
    </div>
  );
}
