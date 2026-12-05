import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

/**
 * A public/ image path with a short hash of the file's bytes appended
 * ("/images/home/artists/photos/0/image.avif?v=1a2b3c4d"). Keystatic names
 * images inside a list by slot (photos/0/image.avif), so swapping or
 * replacing a photo keeps its URL, and the image optimiser and browsers keep
 * serving the old picture. The hash changes whenever the file does. The
 * query must be allowed by `images.localPatterns` in next.config.ts. Falls
 * back to the bare path if the file can't be read. Server only.
 */
export const versionedImageSrc = cache(
  async (publicPath: string): Promise<string> => {
    if (!publicPath.startsWith("/") || publicPath.includes("..")) {
      return publicPath;
    }
    try {
      const bytes = await readFile(
        path.join(process.cwd(), "public", publicPath),
      );
      const hash = createHash("sha256").update(bytes).digest("hex");
      return `${publicPath}?v=${hash.slice(0, 8)}`;
    } catch {
      return publicPath;
    }
  },
);
