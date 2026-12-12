"use client";

import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "@heroui/react";
import { cn } from "@/lib/cn";

interface IconButtonProps extends Omit<ButtonProps, "children" | "isIconOnly"> {
  label: string;
  children: ReactNode;
  tone?: "neutral" | "primary";
  size?: "sm" | "md";
}

/**
 * Square-ish icon button on HeroUI's Button with `isIconOnly`, so the press and
 * focus behaviour is the design system's, not hand-rolled.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { label, children, className, tone = "neutral", size = "md", ...rest },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        isIconOnly
        size={size === "sm" ? "sm" : "md"}
        aria-label={label}
        className={cn(
          "h-8 w-8 min-h-8 rounded-[var(--app-radius-control)]",
          tone === "neutral" &&
            "border border-border bg-surface text-muted hover:bg-surface-secondary hover:text-foreground",
          tone === "primary" && "bg-foreground text-background",
          typeof className === "string" ? className : undefined,
        )}
        {...rest}
      >
        {children}
      </Button>
    );
  },
);
