"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger direct children of the wrapper instead of the wrapper itself. */
  stagger?: boolean;
  /** Seconds to wait before this reveal starts. */
  delay?: number;
  /** Travel distance in px; bigger for bigger blocks. */
  distance?: number;
  /** Play only once (default) or every time it re-enters the viewport. */
  once?: boolean;
}

/**
 * Scroll-linked entrance. One component so a page does not grow fifteen copies
 * of the same `gsap.from` and drift out of sync.
 *
 * Everything animates from a *tiny* offset — 14px, not 60 — because the page
 * already moves; a larger slide reads as sliding boxes rather than content
 * settling. The clip on the wrapper is deliberately absent: clipping to hide
 * the start position fights sticky children and cuts descenders.
 *
 * Reduced motion is a real branch, not a duration of 0: the tween is never
 * built, so the final state is the plain DOM state and nothing can be left
 * half-faded if the preference flips mid-scroll.
 */
export function Reveal({
  children,
  className,
  stagger = false,
  delay = 0,
  distance = 14,
  once = true,
}: RevealProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      if (prefersReducedMotion()) return;

      const targets = stagger
        ? Array.from(root.children).filter(
            (child): child is HTMLElement => child instanceof HTMLElement,
          )
        : [root];
      if (targets.length === 0) return;

      const tween = gsap.fromTo(
        targets,
        { autoAlpha: 0, y: distance },
        {
          autoAlpha: 1,
          y: 0,
          duration: stagger ? 0.55 : 0.6,
          delay,
          stagger: stagger ? 0.08 : 0,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: root,
            start: "top 88%",
            toggleActions: once ? "play none none none" : "play none none reverse",
          },
        },
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
