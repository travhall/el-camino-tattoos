import type { Metadata } from "next";
import { AftercareSteps } from "@/components/aftercare-steps";
import { Hero } from "@/components/hero";
import { getAftercare, getHero, getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { siteName } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Aftercare",
  description: `How to care for a new tattoo from ${siteName}.`,
  path: "/aftercare",
});

/** Hero, care steps and when to get help, edited under Pages → Aftercare. */
export default async function AftercarePage() {
  const [hero, content, site] = await Promise.all([
    getHero("aftercare"),
    getAftercare(),
    getSite(),
  ]);
  return (
    <div className="stack stack--xl text-page">
      <Hero hero={hero} fallbackHeading="Aftercare" />
      <AftercareSteps content={content} site={site} />
    </div>
  );
}
