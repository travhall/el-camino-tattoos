import type { Metadata } from "next";
import { FaqSections } from "@/components/faq-sections";
import { Hero } from "@/components/hero";
import { getFaq, getHero } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { siteName } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: `Answers to common questions about getting tattooed at ${siteName}.`,
  path: "/faq",
});

/** Hero plus grouped questions, both edited under Pages → FAQ in Keystatic. */
export default async function FaqPage() {
  const [hero, sections] = await Promise.all([getHero("faq"), getFaq()]);
  const questions = sections.flatMap((section) => section.questions);

  // FAQPage structured data, so search can show the answers directly.
  const jsonLd =
    questions.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: questions.map((q) => ({
            "@type": "Question",
            name: q.question,
            acceptedAnswer: { "@type": "Answer", text: q.answer.join("\n\n") },
          })),
        }
      : null;

  return (
    <div className="stack stack--xl text-page">
      <Hero hero={hero} fallbackHeading="FAQ" />
      <FaqSections sections={sections} />
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </div>
  );
}
