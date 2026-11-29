import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Keystatic's GitHub mode redirects localhost to 127.0.0.1 (its GitHub App
  // callback URL), and the dev server blocks dev assets for any host but
  // localhost, which left /keystatic blank. Dev only; no effect on builds.
  allowedDevOrigins: ["127.0.0.1"],
  experimental: { turbopackFileSystemCacheForDev: false },
};

export default nextConfig;
