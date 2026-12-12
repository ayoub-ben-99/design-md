"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export interface OptionListItem<T extends string | number> {
  value: T;
  /** Primary label. */
  label: string;
  /** Optional specimen or swatch rendered on the leading edge. */
  leading?: React.ReactNode;
  /** Optional inline note on the trailing edge, e.g. "AR" or "1.25×". */
  meta?: string;
}

interface OptionListProps<T extends string | number> {
  legend: string;
  name: string;
  options: readonly OptionListItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Number of columns at the `sm` breakpoint and above. */
  columns?: 1 | 2 | 3;
}

const columnClass: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

/**
 * A quiet, dense alternative to <RadioCardGroup>: one row per choice with a
 * leading specimen, the name, and a check mark for the current value. Used
 * where a full card would be too heavy, like the eight font families.
 */
export function OptionList<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  columns = 1,
}: OptionListProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className={cn("grid gap-1.5", columnClass[columns])}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={String(option.value)}
              className={cn(
                "group flex min-w-0 cursor-pointer items-center gap-2.5 border px-2.5 py-2 transition-colors",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-app-primary",
                selected
                  ? "border-app-primary bg-app-primary-soft"
                  : "border-app-border bg-app-surface hover:border-app-border-strong hover:bg-app-muted-bg/50",
              )}
              style={{ borderRadius: "var(--app-radius-control)" }}
            >
              <input
                type="radio"
                name={name}
                value={String(option.value)}
                checked={selected}
                onChange={() => onChange(option.value)}
                aria-label={option.label}
                className="sr-only"
              />
              {option.leading ? (
                <span aria-hidden="true" className="shrink-0">
                  {option.leading}
                </span>
              ) : null}
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-xs font-semibold",
                  selected ? "text-app-primary-ink" : "text-app-text",
                )}
              >
                {option.label}
              </span>
              {option.meta ? (
                <span className="shrink-0 font-mono text-[9px] text-app-muted">
                  {option.meta}
                </span>
              ) : null}
              <Check
                size={13}
                strokeWidth={2.75}
                aria-hidden="true"
                className={cn(
                  "shrink-0 text-app-primary transition-opacity",
                  selected ? "opacity-100" : "opacity-0",
                )}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
