import { fontClasses } from "@/lib/fonts";

// The single root layout: document shell only. The public site (`(site)`) and
// the Keystatic admin (`keystatic`) are nested layouts, so every response,
// including 404s, gets a proper <html lang>. Global CSS is imported by the site
// layout, not here, so the admin stays visually isolated.
/**
 * Marks <html data-js> before the first paint, so scroll entrances
 * (RevealOnView) can hold their parts hidden without a flash. If no
 * RevealOnView has mounted after 4s (scripts failed), the mark comes off and
 * everything shows. If scripts turn up after that, markScriptsReady
 * (src/lib/scripts-ready.ts) puts the mark back for later navigations.
 *
 * It also removes what Netlify injects into <head> on *.netlify.app
 * production pages: a "This site is hosted on Netlify" comment wrapped in
 * newlines. React reads the stray whitespace text as a hydration mismatch
 * (#418) and re-renders the whole page on the client, which wipes data-js and
 * flashes the held entrances. Netlify has no setting to turn it off. The
 * comment sits before this script, so it is already parsed when this runs.
 */
const revealScript = `(function(h){for(var n=h.firstChild;n;){var x=n.nextSibling;if(n.nodeType===8&&/Netlify/.test(n.data)||n.nodeType===3&&!n.data.trim())h.removeChild(n);n=x}})(document.head);document.documentElement.dataset.js="";setTimeout(function(){if(!window.__revealReady)delete document.documentElement.dataset.js},4000)`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: the script below adds data-js to <html>
    // before React hydrates it.
    // data-scroll-behavior: Next turns off the smooth scroll (layout.css)
    // during route changes, so only in-page #anchor jumps animate.
    <html
      lang="en"
      className={fontClasses}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
