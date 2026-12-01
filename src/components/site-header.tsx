import Link from "next/link";
import { HeaderMenu } from "@/components/header-menu";
import { MenuIndex } from "@/components/menu-index";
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
 * wordmark is the way home there). In the phone Menu, Home and the three
 * main pages are the large numbered index and the rest run small beneath.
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
  const desktopLinks = navLinks.filter((link) => !("phoneOnly" in link));
  const inMenuMain = (link: (typeof navLinks)[number]) =>
    !("phoneOnly" in link) || link.href === "/";
  const menuMain = navLinks.filter(inMenuMain);
  const menuMore = navLinks.filter((link) => !inMenuMain(link));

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
          {/* Desktop row: the three main pages with the roll-over label. */}
          <nav aria-label="Primary" className="site-nav">
            {desktopLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                className="site-nav__link"
                roll
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          {/* Phone Menu panel: the numbered index (only one of the two
              navs is ever displayed, so only one is in the a11y tree). */}
          <MenuIndex items={menuMain} more={menuMore} />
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
          {/* Phone Menu: the main action, full width. */}
          <ButtonLink
            href="/contact"
            icon="arrow-up-right"
            className="site-header__book"
          >
            <span className="lg:hidden">Request a consultation</span>
            <span className="hidden lg:inline">Book now</span>
          </ButtonLink>
          {/* Phone Menu: where to find the shop, how to call and where to
              follow it (the topbar and footer carry these on desktop). */}
          {(site.street || site.phone || site.socials.length > 0) && (
            <address className="menu-contact">
              {site.street && (
                <div className="menu-contact__row">
                  <p className="menu-contact__label">Find us</p>
                  <div>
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
                <div className="menu-contact__row">
                  <p className="menu-contact__label">Call or text</p>
                  <a
                    href={phoneHref(site.phone)}
                    className="link menu-contact__phone"
                  >
                    {site.phone}
                  </a>
                </div>
              )}
              {site.socials.length > 0 && (
                <div className="menu-contact__row">
                  <p className="menu-contact__label">Follow</p>
                  <ul className="menu-contact__socials">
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
                </div>
              )}
            </address>
          )}
        </HeaderMenu>
      </div>
    </header>
  );
}
