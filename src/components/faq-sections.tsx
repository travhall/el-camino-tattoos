import type { CSSProperties } from "react";
import { RevealOnView } from "@/components/reveal-on-view";
import type { FaqSection } from "@/lib/content";

/**
 * The FAQ page's grouped questions (Pages → FAQ in Keystatic): each group's
 * heading beside its questions from lg, above them on smaller screens. Every
 * question has an id, so it can be linked (/faq#deposit). Each group fades
 * up as it scrolls in, its questions a beat apart. Renders nothing without
 * questions.
 */
export function FaqSections({
  sections,
  loadDelay = 450,
}: {
  sections: FaqSection[];
  /** Wait for the hero's entrance when a group is on screen at load. */
  loadDelay?: number;
}) {
  if (sections.length === 0) return null;
  return (
    <div className="faq">
      {sections.map((section, s) => (
        <RevealOnView
          as="section"
          key={section.heading || s}
          aria-labelledby={`faq-section-${s}`}
          className="faq-section"
          loadDelay={loadDelay}
        >
          <h2 id={`faq-section-${s}`} className="faq-section__heading">
            {section.heading || "Questions"}
          </h2>
          <div className="faq-section__questions">
            {section.questions.map((q, i) => (
              <div
                key={q.anchor}
                id={q.anchor}
                className="faq-question"
                style={{ "--i": i } as CSSProperties}
              >
                <h3 className="heading-4 faq-question__title">{q.question}</h3>
                {q.answer.map((paragraph) => (
                  <p key={paragraph} className="measure">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </RevealOnView>
      ))}
    </div>
  );
}
