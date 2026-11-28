import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

export type Dimensions = { width: number; height: number };

/**
 * Pixel size of an image under public/ (a Keystatic upload path such as
 * "/images/pieces/x/image.jpg"), as displayed: a JPEG whose EXIF orientation
 * turns it sideways reports its width and height swapped, as browsers and the
 * image optimiser show it. Reads only the header; JPEG, PNG, WebP and AVIF.
 * Null for anything else or an unreadable file, so callers keep a fallback
 * shape. Server only (reads the file system).
 */
export const getImageDimensions = cache(
  async (publicPath: string): Promise<Dimensions | null> => {
    if (!publicPath.startsWith("/") || publicPath.includes("..")) return null;
    try {
      const buffer = await readFile(
        path.join(process.cwd(), "public", publicPath),
      );
      return readDimensions(buffer);
    } catch {
      return null;
    }
  },
);

export function readDimensions(b: Buffer): Dimensions | null {
  if (b.length < 32) return null;
  // PNG: IHDR is the first chunk.
  if (b.readUInt32BE(0) === 0x89504e47) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  // JPEG
  if (b[0] === 0xff && b[1] === 0xd8) return readJpeg(b);
  // WebP
  if (
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X")
      return {
        width: 1 + b.readUIntLE(24, 3),
        height: 1 + b.readUIntLE(27, 3),
      };
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return {
        width: 1 + (bits & 0x3fff),
        height: 1 + ((bits >> 14) & 0x3fff),
      };
    }
    if (chunk === "VP8 ")
      return {
        width: b.readUInt16LE(26) & 0x3fff,
        height: b.readUInt16LE(28) & 0x3fff,
      };
    return null;
  }
  // AVIF / HEIF: the 'ispe' (image spatial extent) property. A gridded image
  // also lists its tiles, so take the largest.
  if (b.toString("ascii", 4, 8) === "ftyp") {
    let best: Dimensions | null = null;
    for (let i = b.indexOf("ispe"); i !== -1; i = b.indexOf("ispe", i + 4)) {
      if (i + 16 > b.length) break;
      const width = b.readUInt32BE(i + 8);
      const height = b.readUInt32BE(i + 12);
      if (!best || width * height > best.width * best.height)
        best = { width, height };
    }
    return best;
  }
  return null;
}

function readJpeg(b: Buffer): Dimensions | null {
  let orientation = 1;
  let offset = 2;
  while (offset + 9 < b.length) {
    if (b[offset] !== 0xff) return null;
    const marker = b[offset + 1];
    const length = b.readUInt16BE(offset + 2);
    // APP1 Exif: note the orientation.
    if (
      marker === 0xe1 &&
      b.toString("ascii", offset + 4, offset + 8) === "Exif"
    )
      orientation = exifOrientation(b, offset + 10) ?? orientation;
    // Start of frame (SOF0-SOF15, but not DHT, JPG or DAC).
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      const height = b.readUInt16BE(offset + 5);
      const width = b.readUInt16BE(offset + 7);
      // Orientations 5 to 8 turn the image a quarter.
      return orientation >= 5
        ? { width: height, height: width }
        : { width, height };
    }
    offset += 2 + length;
  }
  return null;
}

function exifOrientation(b: Buffer, tiff: number): number | null {
  if (tiff + 8 > b.length) return null;
  const little = b.toString("ascii", tiff, tiff + 2) === "II";
  const u16 = (at: number) =>
    little ? b.readUInt16LE(at) : b.readUInt16BE(at);
  const u32 = (at: number) =>
    little ? b.readUInt32LE(at) : b.readUInt32BE(at);
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > b.length) return null;
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > b.length) return null;
    if (u16(entry) === 0x0112) return u16(entry + 8);
  }
  return null;
}
