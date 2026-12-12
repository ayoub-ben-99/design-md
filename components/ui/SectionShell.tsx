"use client";

import type { ReactNode } from "react";
import { Card } from "@heroui/react";

interface SectionShellProps {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}

/**
 * One decision panel, built on HeroUI's Card so surface, padding and border
 * radius come from the Framer theme rather than ad-hoc CSS.
 */
export function SectionShell({ id, title, description, icon, children }: SectionShellProps) {
  return (
    <Card
      id={`section-${id}`}
      aria-labelledby={`heading-${id}`}
      data-option-card
      variant="secondary"
      className="gap-0 border border-border bg-surface p-4 shadow-none sm:p-5"
    >
      <h2 id={`heading-${id}`} className="sr-only">
        {title}
      </h2>
      <Card.Header className="mb-4 flex-row items-start gap-3 p-0">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-border bg-surface-secondary text-muted"
        >
          {icon}
        </span>
        <p className="min-w-0 flex-1 pt-1.5 text-[12px] leading-[1.4] text-muted">{description}</p>
      </Card.Header>
      <Card.Content className="space-y-4 p-0">{children}</Card.Content>
    </Card>
  );
}
