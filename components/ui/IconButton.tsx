"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  tone?: "neutral" | "primary";
  size?: "sm" | "md";
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { label, children, className, tone = "neutral", size = "md", ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex shrink-0 items-center justify-center border transition-colors duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
          tone === "neutral"
            ? "border-app-border bg-app-surface text-app-muted hover:border-app-border-strong hover:text-app-text"
            : "border-transparent bg-app-primary text-app-on-primary hover:brightness-105",
          size === "md" ? "h-9 w-9" : "h-8 w-8",
          className,
        )}
        style={{ borderRadius: "var(--app-radius-control)" }}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
