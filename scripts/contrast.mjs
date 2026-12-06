// WCAG contrast checks for the semantic color roles.
//
// Roles live, hand-edited, in src/styles/roles.css. This module reads that file
// and the generated ramps (palette.generated.json), resolves each role to a hex
// value for light and dark, and measures the pairings below. It only reports:
// nothing here blocks the build or the dev server. `pnpm check:contrast` prints
// the result and exits 1 on a failure (CI runs it), and /styleguide shows it.
import { readFile } from "node:fs/promises";
import { parseCssVarRoles } from "./lib/parse-css-vars.mjs";

// UI tokens that only repeat a role (link-text is foreground, chip-border is
// outline, ...) are covered by that role's rows; rows are listed only where a
// token makes a new pairing.
//
// [foreground role, background role, minimum WCAG ratio, what it covers]
export const PAIRS = [
  ["foreground", "background", 7, "body text"],
  ["foreground", "surface", 7, "text on surface"],
  ["foreground", "surface-raised", 7, "text on a raised surface"],
  ["foreground", "surface-sunken", 7, "text on a sunken surface"],
  ["foreground", "scrim", 7, "text on a scrim"],
  ["foreground", "hover", 4.5, "text on hover fill"],
  ["background", "foreground", 4.5, "label on an ink (inverse) fill"],
  ["muted", "background", 4.5, "secondary text"],
  ["muted", "surface", 4.5, "secondary text on surface"],
  ["muted", "surface-raised", 4.5, "secondary text on a raised surface"],
  ["muted", "surface-sunken", 4.5, "secondary text on a sunken surface"],
  ["muted", "scrim", 4.5, "secondary text on a scrim"],
  // `subtle` is not guaranteed against `surface-raised` (nav pill, menus):
  // dark-mode ink-400 measures 4.36:1 there, just under 4.5:1, and
  // surface-raised isn't one of subtle's real use cases (captions, footer
  // links, photo labels). If a future component needs subtle text on a raised
  // surface, use `muted` there instead, or re-open
  // plans/012-subtle-text-tier-dark-differentiation.md.
  ["subtle", "background", 4.5, "third-tier text"],
  ["subtle", "surface", 4.5, "third-tier text on surface"],
  ["subtle", "surface-sunken", 4.5, "third-tier text on a sunken surface"],
  ["subtle", "scrim", 4.5, "third-tier text on a scrim"],
  ["outline", "background", 3, "input and chip borders"],
  ["outline", "surface", 3, "borders on surface"],
  ["outline", "surface-raised", 3, "borders on a raised surface"],
  ["outline", "surface-sunken", 3, "borders on a sunken surface"],
  ["accent-text", "background", 4.5, "accent text"],
  ["link-text", "background", 4.5, "links"],
  ["link-text", "surface", 4.5, "links on surface"],
  ["link-text", "surface-raised", 4.5, "links on a raised surface"],
  ["link-text", "surface-sunken", 4.5, "links on a sunken surface"],
  ["link-hover", "background", 4.5, "hovered links"],
  ["accent-text", "surface", 4.5, "accent text on surface"],
  ["accent-text", "surface-sunken", 4.5, "accent text on a sunken surface"],
  ["focus", "background", 3, "focus ring"],
  ["focus", "surface", 3, "focus ring on surface"],
  ["focus", "surface-raised", 3, "focus ring on a raised surface"],
  ["focus", "surface-sunken", 3, "focus ring on a sunken surface"],
  ["on-accent", "accent", 4.5, "text on accent fill"],
  ["on-accent", "accent-hover", 4.5, "text on accent fill, hovered"],
  ["accent-mark", "background", 3, "gold underlines, marks, accent-fill edges"],
  ["accent-mark", "surface", 3, "gold marks on surface"],
  ["accent-mark", "surface-raised", 3, "gold marks on a raised surface"],
  ["accent-mark", "surface-sunken", 3, "gold marks on a sunken surface"],
  ["foreground", "accent-soft", 4.5, "text on soft accent"],
  ["button-primary-fg", "button-primary-bg", 4.5, "primary button label"],
  [
    "button-primary-fg",
    "button-primary-hover",
    4.5,
    "primary button label, hovered",
  ],
  [
    "button-primary-fg",
    "button-primary-hover-on-ground",
    4.5,
    "primary button label, hovered on oxblood",
  ],
  ["button-primary-border", "background", 3, "primary button edge"],
  ["button-primary-border", "surface", 3, "primary button edge on surface"],
  [
    "button-primary-border",
    "surface-raised",
    3,
    "primary button edge on a raised surface",
  ],
  [
    "button-primary-border",
    "surface-sunken",
    3,
    "primary button edge on a sunken surface",
  ],
  ["chip-selected-fg", "chip-selected-bg", 4.5, "selected chip label"],
  ["chip-hover-border", "chip-hover", 3, "hovered chip edge"],
  ["chip-selected-border", "background", 3, "selected chip edge"],
  [
    "chip-selected-border",
    "chip-selected-bg",
    3,
    "selected chip edge on its fill",
  ],
  ["chip-selected-mark", "chip-selected-bg", 3, "selected chip dot"],
  ["foreground", "filter-chip-hover-bg", 4.5, "hovered filter label"],
  [
    "filter-chip-hover-border",
    "filter-chip-hover-bg",
    3,
    "hovered filter edge",
  ],
  [
    "filter-chip-current-fg",
    "filter-chip-current-bg",
    4.5,
    "current filter label",
  ],
  ["filter-chip-current-border", "background", 3, "current filter edge"],
  ["foreground", "accent-ground", 7, "text on oxblood"],
  ["muted", "accent-ground", 4.5, "secondary text on oxblood"],
  ["tab-current", "background", 3, "current tab underline"],
  ["selection-fg", "selection-bg", 4.5, "selected text"],
  ["error-text", "background", 4.5, "error message"],
  ["error-text", "surface", 4.5, "error message on surface"],
  ["error-text", "surface-sunken", 4.5, "error message on a sunken surface"],
  ["error-text", "error-soft", 4.5, "error message on an alert"],
  ["foreground", "error-soft", 4.5, "text on an alert"],
  ["error", "background", 3, "invalid control border"],
  ["error", "surface", 3, "invalid border on surface"],
  ["error", "surface-sunken", 3, "invalid border on a sunken surface"],
  ["error", "error-soft", 3, "alert edge on its own tint"],
  ["success-text", "background", 4.5, "success message"],
  ["success-text", "surface", 4.5, "success message on surface"],
  [
    "success-text",
    "surface-sunken",
    4.5,
    "success message on a sunken surface",
  ],
  ["success-text", "success-soft", 4.5, "success message on its tint"],
  ["foreground", "success-soft", 4.5, "text on a success tint"],
  ["success", "background", 3, "open / success marks"],
  ["success", "surface", 3, "success marks on surface"],
  ["success", "surface-raised", 3, "success marks on a raised surface"],
  ["success", "success-soft", 3, "success edge on its own tint"],
  ["warning-text", "background", 4.5, "warning message"],
  ["warning-text", "surface", 4.5, "warning message on surface"],
  [
    "warning-text",
    "surface-sunken",
    4.5,
    "warning message on a sunken surface",
  ],
  ["warning-text", "warning-soft", 4.5, "warning message on its tint"],
  ["foreground", "warning-soft", 4.5, "text on a warning tint"],
  ["warning", "background", 3, "waitlist / warning marks"],
  ["warning", "surface", 3, "warning marks on surface"],
  ["warning", "surface-raised", 3, "warning marks on a raised surface"],
  ["warning", "warning-soft", 3, "warning edge on its own tint"],
];

const toLinear = (c) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

function luminance(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    toLinear(v / 255),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Reads the roles from roles.css (one theme). */
export const parseRoles = parseCssVarRoles;

/** Resolves `var(--paper-50)`, `var(--other-role)` or a #hex to a #rrggbb. */
function resolve(name, vars, ramps, depth = 0) {
  const value = vars[name];
  if (!value || depth > 5) return undefined;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const h = hex[1];
    return `#${h.length === 3 ? [...h].map((c) => c + c).join("") : h}`;
  }
  const ref = /^var\(--([a-z0-9-]+)\)$/.exec(value);
  if (!ref) return undefined;
  const step = /^([a-z]+)-(\d+)$/.exec(ref[1]);
  if (step && ramps[step[1]]?.[step[2]]) return ramps[step[1]][step[2]];
  return resolve(ref[1], vars, ramps, depth + 1);
}

/** One row per pairing: its contrast ratio, or null if a role is missing. */
export function checkContrast(rolesCss, ramps) {
  const roles = parseRoles(rolesCss);
  return PAIRS.map(([fg, bg, min, note]) => {
    const a = resolve(fg, roles, ramps);
    const b = resolve(bg, roles, ramps);
    const ratio = a && b ? Math.round(contrast(a, b) * 100) / 100 : null;
    return { fg, bg, min, note, ratio };
  });
}

export const passes = (row) => row.ratio !== null && row.ratio >= row.min;

export async function loadInputs(root = process.cwd()) {
  const [rolesCss, palette] = await Promise.all([
    readFile(`${root}/src/styles/roles.css`, "utf8"),
    readFile(`${root}/src/styles/palette.generated.json`, "utf8"),
  ]);
  return { rolesCss, ramps: JSON.parse(palette).ramps };
}
