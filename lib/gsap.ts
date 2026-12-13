"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);
gsap.defaults({ ease: "power2.out", duration: 0.4 });

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Runs `build` only when the user allows motion, and cleans it up when the
 * preference flips back to reduced motion. `build` must return a cleanup
 * function so gsap.matchMedia can revert every tween it created.
 */
export function withMotionPermission(build: () => () => void): () => void {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => build());
  return () => media.revert();
}

export { gsap, ScrollTrigger, useGSAP };
