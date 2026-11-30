import Link from "next/link";
import { HeaderMenu } from "@/components/header-menu";
import { NauticalStar } from "@/components/nautical-star";
import { NavLink } from "@/components/nav-link";
import { ShopStatus } from "@/components/shop-status";
import { ButtonLink, IconButtonLink } from "@/components/ui/button";
import { getSite } from "@/lib/content";
import { hasHours } from "@/lib/hours";
import { phoneHref } from "@/lib/site";

/**
 * Site navigation, shared by the header and the footer, in the design's
 * order. `phoneOnly` links are in the phone Menu panel and the footer but
 * not the desktop header row, which keeps to the three main pages (the
 * wordmark is the way home there).
 */
export const navLinks = [
  { href: "/", label: "Home", phoneOnly: true },
  { href: "/artists", label: "Artists" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
  { href: "/aftercare", label: "Aftercare", phoneOnly: true },
  { href: "/faq", label: "FAQ", phoneOnly: true },
] as const;

/**
 * Topbar (walk-ins, location, phone) over a three-column nav row: links,
 * centred wordmark, booking and social. The topbar scrolls away and the nav
 * row stays pinned (see .site-header in components.css).
 */
export async function SiteHeader() {
  const site = await getSite();
  const cityLine = [site.city, site.region].filter(Boolean).join(", ");
  const hasStatus = Boolean(site.walkInNote) || hasHours(site.hours);
  const hasTopbar = hasStatus || Boolean(cityLine || site.phone);

  return (
    <header className="site-header">
      {hasTopbar && (
        <div className="site-topbar">
          {hasStatus ? (
            <Link href="/contact" className="site-topbar__walkin">
              <ShopStatus
                hours={site.hours}
                walkIns={site.walkIns}
                walkInNote={site.walkInNote}
                className="shop-status"
              />
            </Link>
          ) : (
            <span />
          )}
          <div className="site-topbar__right">
            {cityLine && (
              <span className="site-topbar__location">Downtown {cityLine}</span>
            )}
            {cityLine && site.phone && (
              <NauticalStar className="site-topbar__star" />
            )}
            {site.phone && (
              <a href={phoneHref(site.phone)} className="site-topbar__phone">
                {site.phone}
              </a>
            )}
          </div>
        </div>
      )}
      <div className="site-header__inner">
        {/* The way home on desktop (Home isn't in that row). On the
            homepage it is the current page: aria-current, and "El Camino"
            takes the nav's gold. */}
        <NavLink href="/" className="site-header__brand">
          {/* Only "El Camino" rolls over (.nav-roll), not the tagline. On
              the homepage it stays put in gold (components.css). */}
          <span className="site-header__wordmark nav-roll">
            <span className="nav-roll__label">El Camino</span>
            <span className="nav-roll__copy" aria-hidden="true">
              El Camino
            </span>
          </span>
          <span className="site-header__tagline">Tattoo</span>
        </NavLink>
        <HeaderMenu>
          <nav aria-label="Primary" className="site-nav">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                className={
                  "phoneOnly" in link
                    ? "site-nav__link site-nav__link--phone"
                    : "site-nav__link"
                }
                roll
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="site-header__actions">
            {/* Points at /contact until a booking flow exists. */}
            <ButtonLink
              href="/contact"
              variant="ghost"
              icon="arrow-up-right"
              className="site-header__cta"
            >
              Book now
            </ButtonLink>
            {site.socials.length > 0 && (
              <ul className="site-header__socials">
                {site.socials.map(({ url, label, icon }) => (
                  <li key={url}>
                    <IconButtonLink
                      href={url}
                      rel="noopener noreferrer"
                      icon={icon}
                      label={label}
                      variant="ghost"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
          {(site.street || site.phone) && (
            <address className="site-header__contact">
              {site.street && (
                <div className="mb-2 flex flex-row gap-2">
                  <div className="basis-1/2">
                    <p className="site-header__contact-label">Find us</p>
                  </div>
                  <div className="basis-1/2">
                    <p>{site.street}</p>
                    {(cityLine || site.postalCode) && (
                      <p>
                        {[cityLine, site.postalCode].filter(Boolean).join(" ")}
                      </p>
                    )}
                  </div>
                </div>
              )}
              {site.phone && (
                <div className="flex flex-row gap-2">
                  <div className="basis-1/2">
                    <p className="site-header__contact-label">Call or text</p>
                  </div>
                  <div className="basis-1/2">
                    <a href={phoneHref(site.phone)} className="link">
                      {site.phone}
                    </a>
                  </div>
                </div>
              )}
            </address>
          )}
        </HeaderMenu>
      </div>
    </header>
  );
}
