import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Keystatic's GitHub mode redirects localhost to 127.0.0.1 (its GitHub App
  // callback URL), and the dev server blocks dev assets for any host but
  // localhost, which left /keystatic blank. Dev only; no effect on builds.
  allowedDevOrigins: ["127.0.0.1"],
  // The Keystatic reader opens content/ by a path built at runtime, which
  // file tracing can't see. Prerendered pages never notice, but pages
  // rendered per request (Portfolio and Contact read the query string) run
  // in a Netlify function, which shipped without content/ and rendered empty.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  experimental: { turbopackFileSystemCacheForDev: false },
  images: {
    // Local images are Keystatic uploads under /images, plus the styleguide's
    // samples under /demo. Only the home
    // artists photos carry a ?v= content hash (src/lib/versioned-src.ts),
    // because Keystatic reuses their slot-based filenames; everything else
    // must have no query string.
    localPatterns: [
      { pathname: "/images/home/**" },
      { pathname: "/images/**", search: "" },
      // Styleguide samples (public/demo).
      { pathname: "/demo/**", search: "" },
    ],
  },
};

export default nextConfig;
