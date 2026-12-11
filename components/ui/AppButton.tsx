"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import {
  gsap,
  prefersReducedMotion,
} from "@/lib/gsap";
import { cn } from "@/lib/cn";

type AppButtonVariant = "primary" | "secondary" | "ghost";

interface AppButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AppButtonVariant;
  size?: "sm" | "md";
  icon?: ReactNode;
  iconAfter?: ReactNode;
  children: ReactNode;
}

const variants: Record<AppButtonVariant, string> = {
  primary:
    "border-transparent bg-app-primary text-app-on-primary hover:brightness-[1.05] active:brightness-95",
  secondary:
    "border-app-border-strong bg-app-surface text-app-text hover:bg-app-muted-bg",
  ghost:
    "border-transparent bg-transparent text-app-muted hover:bg-app-muted-bg hover:text-app-text",
};

export const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(
  function AppButton(
    { variant = "secondary", size = "md", icon, iconAfter, children, className, onPointerEnter, onPointerLeave, ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (!prefersReducedMotion() && !event.currentTarget.disabled) {
            gsap.to(event.currentTarget, {
              scale: 1.03,
              duration: 0.18,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          gsap.to(event.currentTarget, {
            scale: 1,
            duration: 0.22,
            ease: "power2.out",
            overwrite: "auto",
          });
        }}
        className={cn(
          "inline-flex select-none items-center justify-center gap-1.5 border font-semibold transition-[background,color,border,filter] duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100",
          size === "md" ? "h-10 px-4 text-sm" : "h-8 px-2.5 text-xs",
          variants[variant],
          className,
        )}
        style={{ borderRadius: "var(--app-radius-control)" }}
        {...rest}
      >
        {icon ? (
          <span aria-hidden="true" className="shrink-0">
            {icon}
          </span>
        ) : null}
        <span className="truncate">{children}</span>
        {iconAfter ? (
          <span aria-hidden="true" className="shrink-0">
            {iconAfter}
          </span>
        ) : null}
      </button>
    );
  },
);
