"use client";

import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "@heroui/react";
import { cn } from "@/lib/cn";
import { ButtonContent, buttonGridClass } from "@/components/ui/ButtonContent";

interface AppButtonProps extends Omit<ButtonProps, "variant" | "children"> {
  /** HeroUI semantic variant; the Framer look is applied by the theme. */
  variant?: "primary" | "secondary" | "tertiary" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  iconAfter?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * The builder's button. All colour comes from the HeroUI variant classes, which
 * `app/globals.css` maps onto the Framer palette: white pill for primary, a
 * charcoal pill for secondary, quiet text for tertiary. Only layout and shape
 * are set here.
 */
export const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(function AppButton(
  { variant = "secondary", size = "md", icon, iconAfter, children, className, ...rest },
  ref,
) {
  const hasIcons = icon != null || iconAfter != null;

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={cn(
        buttonGridClass,
        "items-center rounded-[var(--app-radius-pill)] font-medium",
        hasIcons ? "gap-1.5" : "gap-0",
        className,
      )}
      {...rest}
    >
      <ButtonContent icon={icon} iconAfter={iconAfter}>
        {children}
      </ButtonContent>
    </Button>
  );
});
