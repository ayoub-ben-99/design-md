"use client";

import { Check, X } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { useDesign } from "@/context/DesignContext";

/** Global toast. Reads the shared feedback so any route can report an action. */
export function Toast() {
  const { feedback } = useDesign();
  const visible = feedback.kind !== "idle";

  useGSAP(
    () => {
      if (!visible || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        "[data-toast]",
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" },
      );
      return () => {
        tween.kill();
      };
    },
    { dependencies: [feedback.message, feedback.kind] },
  );

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4"
    >
      <div
        data-toast
        className={cn(
          "pointer-events-auto flex max-w-md items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur",
          feedback.kind === "success"
            ? "border-transparent bg-app-success-soft text-app-success"
            : "border-transparent bg-app-error-soft text-app-error",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
            feedback.kind === "success"
              ? "bg-app-success text-app-surface"
              : "bg-app-error text-app-surface",
          )}
        >
          {feedback.kind === "success" ? (
            <Check size={10} strokeWidth={3} />
          ) : (
            <X size={10} strokeWidth={3} />
          )}
        </span>
        <span className="truncate">{feedback.message}</span>
      </div>
    </div>
  );
}
