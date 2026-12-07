import { NavLink } from "@/components/nav-link";
import { ShopAddress } from "@/components/shop-info";
import { RevealOnView } from "@/components/reveal-on-view";
import { ShopPromises } from "@/components/shop-promises";
import { ShopStatus } from "@/components/shop-status";
import { navLinks } from "@/components/site-header";
import { getSite } from "@/lib/content";
import { phoneHref, siteName } from "@/lib/site";

/**
 * Rounded footer band: contact, walk-in status and nav, then the shop's
 * promises, over an oversized wordmark. On desktop it reveals on scroll: the
 * band's top edge rises while its content stays pinned to the bottom of the
 * viewport (.scroll-reveal in components.css). Its parts then play one
 * entrance together (RevealOnView, once the top row is uncovered), top to
 * bottom. CSS only, so it stays a plain block where scroll-driven
 * animation isn't supported or motion is reduced.
 */
export async function SiteFooter() {
  const site = await getSite();

  return (
    <footer className="site-footer scroll-reveal grain">
      <RevealOnView
        className="site-footer__inner scroll-reveal__content"
        observe=".site-footer__top"
      >
        <div className="site-footer__top">
          <div className="site-footer__contact">
            <ShopAddress site={site} />
            {site.phone && (
              <a href={phoneHref(site.phone)} className="site-footer__link">
                {/* The nav links' roll-over (.nav-roll), as NavLink does. */}
                <span className="nav-roll">
                  <span className="nav-roll__label">{site.phone}</span>
                  <span className="nav-roll__copy" aria-hidden="true">
                    {site.phone}
                  </span>
                </span>
              </a>
            )}
          </div>
          <p className="site-footer__status">
            <ShopStatus
              hours={site.hours}
              walkIns={site.walkIns}
              walkInNote={site.walkInNote}
              className="shop-status"
            />
          </p>
          <nav aria-label="Footer" className="site-footer__nav">
            {navLinks.map(({ href, label }) => (
              <NavLink
                key={href}
                href={href}
                className="site-footer__link"
                roll
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        {/* Decorative: the copyright line below carries the name. The text
            is drawn from data-text by CSS, so it is neither read out nor
            measured for contrast; it is a faint backdrop, not text to read. */}
        <span
          aria-hidden="true"
          data-text="El Camino Tattoo"
          className="site-footer__wordmark"
        />
        <ShopPromises
          promises={site.promises}
          className="site-footer__promises"
          reveal={false}
        />
        <p className="site-footer__copyright">
          © {new Date().getFullYear()} {siteName}
        </p>
      </RevealOnView>
    </footer>
  );
}
