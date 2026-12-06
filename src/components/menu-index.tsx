"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type MenuLink = { href: string; label: string };

/**
 * The phone Menu's links as a numbered index, like a sheet of flash: the
 * main pages large and numbered, then the secondary pages small and inline
 * beneath. The current page's number sits on a gold brush (.brush-number,
 * the What to expect motif; it paints in as the Menu opens) and its label
 * goes gold and semibold, so the cue is a change of shape and weight,
 * never colour alone.
 *
 * A link is current on an exact match with the pathname and "inside" for a
 * page under it (not for Home, which every path is under); aria-current
 * carries both, and the styles hang off it. `current` overrides the
 * pathname, for the style guide's samples.
 */
export function MenuIndex({
  items,
  more = [],
  current,
  label = "Primary",
}: {
  items: readonly MenuLink[];
  more?: readonly MenuLink[];
  current?: string;
  label?: string;
}) {
  const pathname = usePathname() ?? "";
  const here = current ?? pathname;
  const ariaCurrent = (href: string) =>
    here === href
      ? ("page" as const)
      : href !== "/" && here.startsWith(`${href}/`)
        ? ("true" as const)
        : undefined;

  return (
    <nav aria-label={label} className="menu-index">
      <ol className="menu-index__main">
        {items.map((item, index) => {
          const isCurrent = ariaCurrent(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className="menu-index__link"
                aria-current={isCurrent}
              >
                {/* Decoration: the list is already ordered. */}
                <span
                  className={
                    isCurrent
                      ? "menu-index__number brush-number"
                      : "menu-index__number"
                  }
                  aria-hidden="true"
                >
                  <span className="brush-number__label">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="menu-index__label">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {more.length > 0 && (
        <ul className="menu-index__more">
          {more.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="menu-index__more-link"
                aria-current={ariaCurrent(item.href)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
