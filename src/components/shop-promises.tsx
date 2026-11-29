import type { CSSProperties } from "react";
import { NauticalStar } from "@/components/nautical-star";
import { RevealOnView } from "@/components/reveal-on-view";

/**
 * The shop's short promises, separated by stars. As the row scrolls into
 * view each line rises from behind its baseline, left to right, like the
 * section headings (RevealOnView; components.css). Renders nothing if there
 * are none.
 */
export function ShopPromises({ promises }: { promises: readonly string[] }) {
  if (promises.length === 0) return null;

  return (
    <RevealOnView as="ul" className="shop-promises" aria-label="Our promises">
      {promises.map((promise, index) => (
        <li
          key={promise}
          className="shop-promises__item"
          style={{ "--i": index } as CSSProperties}
        >
          {index > 0 && <NauticalStar className="shop-promises__star" />}
          <span className="shop-promises__line">{promise}</span>
        </li>
      ))}
    </RevealOnView>
  );
}
