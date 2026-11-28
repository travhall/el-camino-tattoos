"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Nav link that reports where the visitor is. `aria-current="page"` on an
 * exact match, `"true"` when inside that section (e.g. /portfolio/koi under
 * Portfolio). Styling hangs off the attribute, not a class.
 *
 * `roll` adds the roll-over label (.nav-roll in components.css): a gold
 * Being caps copy that rolls up in place of the label on hover and focus,
 * and stays rolled for the current page. The copy is hidden from assistive
 * tech, so the link's name is the label once.
 */
export function NavLink({
  href,
  className,
  roll = false,
  children,
}: {
  href: string;
  className?: string;
  roll?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const current =
    pathname === href
      ? "page"
      : pathname.startsWith(`${href}/`)
        ? "true"
        : undefined;

  return (
    <Link href={href} className={className} aria-current={current}>
      {roll ? (
        <span className="nav-roll">
          <span className="nav-roll__label">{children}</span>
          <span className="nav-roll__copy" aria-hidden="true">
            {children}
          </span>
        </span>
      ) : (
        children
      )}
    </Link>
  );
}
