import Link from "next/link";
import type { CSSProperties } from "react";
import { RevealOnView } from "@/components/reveal-on-view";
import { ShopAddress } from "@/components/shop-info";
import type { AftercareContent, Site } from "@/lib/content";
import { phoneHref } from "@/lib/site";

/**
 * The Aftercare page's numbered care steps and the "When to get help" note
 * (Pages → Aftercare in Keystatic), with the shop's phone, email and address
 * (Shop in Keystatic) beside the note, so help is one tap away. The steps are an ordered list, so the
 * order is in the markup as well as the numbers; they fade up as they scroll
 * in, a beat apart. The note sits on the oxblood ground: a heads-up to act on,
 * not an error. Each part renders only when it has content.
 */
export function AftercareSteps({
  content,
  site,
  loadDelay = 450,
}: {
  content: AftercareContent;
  site: Site;
  /** Wait for the hero's entrance when the steps are on screen at load. */
  loadDelay?: number;
}) {
  const { steps, warning } = content;
  return (
    <>
      {steps.length > 0 && (
        <RevealOnView as="ol" className="aftercare-steps" loadDelay={loadDelay}>
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="aftercare-step"
              style={{ "--i": index } as CSSProperties}
            >
              <span
                className="aftercare-step__number brush-number"
                aria-hidden="true"
              >
                <span className="brush-number__label">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </span>
              <div className="aftercare-step__body">
                <h2 className="heading-3 aftercare-step__title">
                  {step.title}
                </h2>
                {step.text.map((paragraph) => (
                  <p key={paragraph} className="measure">
                    {paragraph}
                  </p>
                ))}
              </div>
            </li>
          ))}
        </RevealOnView>
      )}
      {warning.text.length > 0 && (
        <section
          aria-labelledby="aftercare-help"
          className="aftercare-help grain"
        >
          <div className="aftercare-help__text">
            <h2
              id="aftercare-help"
              className="heading-4 aftercare-help__heading"
            >
              {warning.heading || "When to get help"}
            </h2>
            {warning.text.map((paragraph) => (
              <p key={paragraph} className="measure">
                {paragraph}
              </p>
            ))}
          </div>
          {(site.phone || site.email) && (
            <div className="aftercare-help__contact">
              <p className="aftercare-help__label">Talk to us</p>
              {site.phone && (
                <a
                  href={phoneHref(site.phone)}
                  className="aftercare-help__link aftercare-help__phone"
                >
                  {site.phone}
                </a>
              )}
              {site.email && (
                <a
                  href={`mailto:${site.email}`}
                  className="aftercare-help__link"
                >
                  {site.email}
                </a>
              )}
              <Link href="/contact" className="aftercare-help__link">
                Send a message
              </Link>
              <Link href="/faq#aftercare" className="aftercare-help__link">
                Aftercare questions in the FAQ
              </Link>
              <div className="aftercare-help__address">
                <ShopAddress site={site} />
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}
