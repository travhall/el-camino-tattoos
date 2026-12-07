import type { CSSProperties } from "react";
import { NauticalStar } from "@/components/nautical-star";
import { RevealOnView } from "@/components/reveal-on-view";

/**
 * The shop's short promises, separated by stars. As the row scrolls into
 * view each line rises from behind its baseline, left to right, like the
 * section headings (RevealOnView; components.css). In the site footer
 * (`reveal={false}`) the footer's own reveal plays them with its other
 * parts. Renders nothing if there are none.
 */
export function ShopPromises({
  promises,
  className,
  reveal = true,
}: {
  promises: readonly string[];
  className?: string;
  /** Play its own entrance. Off when a parent RevealOnView plays it. */
  reveal?: boolean;
}) {
  if (promises.length === 0) return null;

  const classes = ["shop-promises", className].filter(Boolean).join(" ");
  const items = promises.map((promise, index) => (
    <li
      key={promise}
      className="shop-promises__item"
      style={{ "--i": index } as CSSProperties}
    >
      {index > 0 && <NauticalStar className="shop-promises__star" />}
      <span className="shop-promises__line">{promise}</span>
    </li>
  ));

  return reveal ? (
    <RevealOnView as="ul" className={classes} aria-label="Our promises">
      {items}
    </RevealOnView>
  ) : (
    <ul className={classes} aria-label="Our promises">
      {items}
    </ul>
  );
}
