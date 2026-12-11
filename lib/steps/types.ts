import type { ReactNode } from "react";
import type { SectionId } from "@/lib/presets";

/**
 * One step of the guided builder. The same descriptor drives the home page
 * list, the step pages, the progress bar and the previous/next links, so a
 * step can never exist in one place but not in another.
 */
export interface StepDescriptor {
  id: SectionId;
  /** 1-based position in the flow. */
  index: number;
  /** Route of the step page, always locale-relative. */
  path: string;
  /** Rendered inside the step page's result area. */
  example: () => ReactNode;
}
