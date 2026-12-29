import type { ReactNode } from "react";

/**
 * Shared button content layout.
 *
 * Centering the icon and label as one flex group makes the label look off-centre:
 * a leading icon pushes it right, while a trailing icon pushes it left. Three
 * grid tracks keep the label in the button's true centre and reserve equal
 * space on both sides for the icons. Empty tracks are intentional; they keep
 * leading and trailing icon buttons on the same alignment system.
 */
export const buttonGridClass =
  "grid w-fit grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]";

export function ButtonContent({
  icon,
  iconAfter,
  children,
}: {
  icon?: ReactNode;
  iconAfter?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 flex min-w-0 items-center justify-self-start"
      >
        {icon}
      </span>
      <span className="col-start-2 row-start-1 min-w-0 truncate text-center">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="col-start-3 row-start-1 flex min-w-0 items-center justify-self-end"
      >
        {iconAfter}
      </span>
    </>
  );
}
