import type { CSSProperties } from "react";
import { RevealOnView } from "@/components/reveal-on-view";
import type { AftercareContent } from "@/lib/content";

/**
 * The Aftercare page's numbered care steps and the "When to get help" note
 * (Pages → Aftercare in Keystatic). The steps are an ordered list, so the
 * order is in the markup as well as the numbers; they fade up as they scroll
 * in, a beat apart. The note sits on the oxblood ground: a heads-up to act on,
 * not an error. Each part renders only when it has content.
 */
export function AftercareSteps({
  content,
  loadDelay = 450,
}: {
  content: AftercareContent;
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
          <h2 id="aftercare-help" className="heading-4 aftercare-help__heading">
            {warning.heading || "When to get help"}
          </h2>
          {warning.text.map((paragraph) => (
            <p key={paragraph} className="measure">
              {paragraph}
            </p>
          ))}
        </section>
      )}
    </>
  );
}
