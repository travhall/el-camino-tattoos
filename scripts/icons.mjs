// Raster fallbacks for the site icon, generated from src/app/icon.svg.
//
// icon.svg stays the primary icon (Next links it as image/svg+xml, and it
// follows the visitor's light or dark scheme). Browsers that don't take SVG
// icons ask for /favicon.ico, and iOS uses apple-icon.png for home-screen
// bookmarks. Neither raster can follow the scheme, so both draw the mark in
// its light colour on its dark colour: legible on any tab bar or wallpaper.
//
// Run `pnpm icons` after changing icon.svg. It renders with Playwright's
// Chromium (already a dev dependency for the tests) and writes
//   src/app/favicon.ico     16, 32 and 48px PNGs in one .ico
//   src/app/apple-icon.png  180px, square (iOS rounds the corners itself)
// Next.js picks both up by file name; no <link> tags to maintain.
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const appDir = new URL("../src/app/", import.meta.url);
const svg = await readFile(new URL("icon.svg", appDir), "utf8");

// The mark's two colours, from icon.svg's own style block: dark by default,
// light under prefers-color-scheme: dark.
const dark = svg.match(/\.mark\{fill:(#[0-9a-f]{3,8})\}/i)?.[1] ?? "#090a0c";
const light =
  svg.match(
    /prefers-color-scheme:dark\)\{\.mark\{fill:(#[0-9a-f]{3,8})\}/i,
  )?.[1] ?? "#f7f8fa";
const lightMark = svg.replace(
  /\.mark\{fill:#[0-9a-f]{3,8}\}/i,
  `.mark{fill:${light}}`,
);
const src = `data:image/svg+xml;base64,${Buffer.from(lightMark).toString("base64")}`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

/** A size×size PNG: the mark centred on the dark colour. */
async function render(size, { padding, radius }) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html>
    <body style="margin:0;background:transparent">
      <div id="icon" style="width:${size}px;height:${size}px;box-sizing:border-box;
        padding:${padding * size}px;background:${dark};border-radius:${radius * size}px;
        display:grid;place-items:center">
        <img src="${src}" style="width:100%;height:auto;display:block">
      </div>
    </body>`);
  await page.waitForFunction(() => document.querySelector("img")?.complete);
  return page.locator("#icon").screenshot({ omitBackground: true });
}

/** An .ico holding PNG images (supported by every browser that reads .ico). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, png } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette colours
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

const favicon = [];
for (const size of [16, 32, 48]) {
  favicon.push({
    size,
    png: await render(size, { padding: 0.12, radius: 0.2 }),
  });
}
await writeFile(new URL("favicon.ico", appDir), ico(favicon));
await writeFile(
  new URL("apple-icon.png", appDir),
  await render(180, { padding: 0.18, radius: 0 }),
);
await browser.close();
console.log("icons: wrote src/app/favicon.ico and src/app/apple-icon.png");
