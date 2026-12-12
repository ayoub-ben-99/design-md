"use client";

import { cn } from "@/lib/cn";

/**
 * The project mark, taken from `app/icon.svg` — the owner's own artwork.
 *
 * The favicon needs a tile: at 16px on a random browser tab strip a bare white
 * glyph disappears. The navbar does not: it sits on the builder's near-black
 * chrome, where the same white paths already read cleanly, and a dark rounded
 * square there just adds a box around the logo. So the tile is dropped and only
 * the two paths are kept at their exact original coordinates, so the mark is
 * never redrawn — only re-framed.
 *
 * The viewBox is the mark's own bounding box, measured from the two paths:
 * 86 × 100.6 at the origin. The icon file's 108 square exists only to hold the
 * tile, so framing on the mark drops that empty margin and the paths keep the
 * exact coordinates they have in `app/icon.svg`.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 86 100.6"
      role="img"
      aria-hidden="true"
      focusable="false"
      className={cn("h-8 w-auto shrink-0", className)}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g>
        <path d="M38.4004 11C40.6831 11 42.8716 11.1595 44.9658 11.4775C40.7949 18.6848 33.6026 24.0571 25.6611 25.7197H16V28.7568C16 31.5 15.999 31.5 15.999 31.5C15.999 31.5 16.0002 32.9577 15.999 33C16.0368 34.3491 15.999 35 16 36.2041V85.8799H37.1201C42.4959 85.8799 46.8904 84.5147 50.3037 81.7842C55.1847 77.8796 61.3622 62.377 62.5467 59.0846C64.8691 52.6287 69.7158 47.1833 75.6953 44.2061C76.4296 47.9056 76.7998 51.7698 76.7998 55.7998C76.7998 64.0771 75.307 71.6294 72.3203 78.4561C69.3336 85.1974 64.981 90.5733 59.2637 94.584C53.6318 98.5945 46.6774 100.6 38.4004 100.6H7.80762C5.58912 100.6 3.71169 99.8744 2.17578 98.4238C0.725242 96.8879 0 95.0106 0 92.792V18.8076C8.3137e-05 16.5891 0.725197 14.7543 2.17578 13.3037C3.71169 11.7678 5.58913 11.0001 7.80762 11H38.4004Z" />
        <path d="M53.5625 0C53.9419 6.29125 56.0014 12.1287 59.2979 17.0703C61.7401 20.7314 64.8618 23.9 68.4824 26.3975C73.5174 29.8706 79.5172 32.0456 85.999 32.4365V32.5635C81.4675 32.8368 77.1719 33.983 73.2764 35.834C67.7066 38.4805 62.9561 42.5698 59.5078 47.6201C56.0892 52.6269 53.9499 58.5768 53.5625 65H53.4355C52.3842 47.5665 38.4326 33.6149 20.999 32.5635V32.4365C27.8401 32.024 34.1442 29.6239 39.3438 25.8076C43.9688 22.4133 47.7167 17.8978 50.1924 12.6611C52.0264 8.78175 53.1637 4.50792 53.4355 0H53.5625Z" />
      </g>
    </svg>
  );
}
