"use client";

import { HomeHero } from "@/components/home/HomeHero";
import { OutputShowcase } from "@/components/home/OutputShowcase";

/**
 * Home body. Two blocks only: the statement, then proof. The proof is one
 * showcase rather than a stack of panels — the same file seen as source, as a
 * rendered document, and as the interface it produces. A menu of the nine steps
 * used to sit beside it; it was the least useful thing on the page for someone
 * who has not started yet, so the showcase now spans the full width and the
 * primary button carries people into the first step.
 */
export function HomeContent() {
  return (
    <div className="pb-10">
      <HomeHero />
      <div className="mt-14 lg:mt-16">
        <OutputShowcase />
      </div>
    </div>
  );
}
