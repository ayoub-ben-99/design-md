"use client";

import { HomeHero } from "@/components/home/HomeHero";
import { OutputShowcase } from "@/components/home/OutputShowcase";
import { DesignPlayground } from "@/components/home/DesignPlayground";
import { ExplainerSection } from "@/components/home/ExplainerSection";
import { Reveal } from "@/components/home/Reveal";

/**
 * Home body. Three blocks, in the order a person asks the questions:
 *
 *  1. **Statement** — the claim, one sentence, one button. (hero)
 *  2. **Proof** — the file and the interface it builds, under a wipe, with the
 *     real controls right under it. "What do I get, and what does using it
 *     feel like?" These two used to be separate full-width slabs with three
 *     headings between them; they are one continuous idea, so they now share a
 *     single section with a hairline between the halves instead of a page break.
 *  3. **Explainer** — what the file is and why an AI follows it. Last, because
 *     it only lands once the thing is concrete.
 *
 * The simplification is mostly subtraction: two of the four previous blocks
 * carried their own titles and padding, which made the page read as a deck of
 * slides rather than one page. Now the headings are small labels and the blocks
 * are separated by 4rem, not by headers.
 */
export function HomeContent() {
  return (
    <div className="pb-10">
      <HomeHero />

      <div className="mt-16 lg:mt-20">
        <Reveal>
          <OutputShowcase />
        </Reveal>

        <div className="mt-16 border-t border-border pt-12 lg:mt-20 lg:pt-14">
          <Reveal>
            <DesignPlayground />
          </Reveal>
        </div>
      </div>

      <div className="mt-16 lg:mt-20">
        <Reveal>
          <ExplainerSection />
        </Reveal>
      </div>
    </div>
  );
}
