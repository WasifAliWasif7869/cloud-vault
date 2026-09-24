#!/usr/bin/env node
/**
 * Parses the design tokens out of app/globals.css and checks every documented
 * foreground/background pair against WCAG 2.1 contrast thresholds.
 *
 * Neither `tsc` nor eslint can see a colour token, so this is the only
 * automated gate on the theme. Run it after any edit to the `:root` block.
 *
 *   node scripts/contrast-check.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, "../app/globals.css"), "utf8");

const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf("@theme inline"));

const raw = new Map();
for (const [, name, value] of rootBlock.matchAll(
  /^\s{2}(--[\w-]+):\s*([^;]+);/gm,
)) {
  raw.set(name, value.trim());
}

/** Resolve `var(--x)` chains down to a literal. */
const resolveVar = (value, depth = 0) => {
  if (depth > 10) return value;
  const match = /^var\((--[\w-]+)\)$/.exec(value.trim());
  if (!match) return value.trim();
  const next = raw.get(match[1]);
  return next === undefined ? value.trim() : resolveVar(next, depth + 1);
};

/** #rgb | #rrggbb | rgb(r g b) | rgb(r g b / a) -> { r, g, b, a } */
const parseColor = (input) => {
  const value = resolveVar(input).replace(/\/\*.*?\*\//g, "").trim();

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const h =
      hex[1].length === 3
        ? [...hex[1]].map((c) => c + c).join("")
        : hex[1];
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: 1,
    };
  }

  const rgb =
    /^rgb\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)$/i.exec(
      value,
    );
  if (rgb) {
    return {
      r: +rgb[1],
      g: +rgb[2],
      b: +rgb[3],
      a: rgb[4] === undefined ? 1 : +rgb[4],
    };
  }

  return null;
};

/** Composite a possibly-translucent colour over an opaque one. */
const over = (fg, bg) =>
  fg.a >= 1
    ? fg
    : {
        r: fg.r * fg.a + bg.r * (1 - fg.a),
        g: fg.g * fg.a + bg.g * (1 - fg.a),
        b: fg.b * fg.a + bg.b * (1 - fg.a),
        a: 1,
      };

const luminance = ({ r, g, b }) => {
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const ratio = (fg, bg) => {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
};

const SURFACES = [
  "--surface-1",
  "--surface-2",
  "--surface-3",
  "--surface-4",
  "--surface-5",
];

/** [foreground, background, minimum, label] */
const PAIRS = [
  // Body text across the whole elevation ladder.
  ...SURFACES.flatMap((s) => [
    ["--foreground", s, 4.5],
    ["--foreground-strong", s, 4.5],
    ["--muted-foreground", s, 4.5],
    ["--primary-text", s, 3, "large/UI text"],
  ]),

  // On-fill pairs: ink sitting on a saturated status colour.
  ["--primary-foreground", "--primary", 4.5],
  ["--destructive-foreground", "--destructive", 4.5],
  ["--success-foreground", "--success", 4.5],
  ["--warning-foreground", "--warning", 4.5],
  ["--info-foreground", "--info", 4.5],
  ["--brand-logo-foreground", "--brand-logo", 4.5],

  // Status text variants on the two surfaces they actually appear on.
  ...["--destructive-text", "--success-text", "--warning-text", "--info-text"]
    .flatMap((t) => [
      [t, "--surface-1", 4.5],
      [t, "--surface-2", 4.5],
    ]),

  // Categorical palettes only need to be distinguishable, not readable.
  ...["1", "2", "3", "4", "5", "6"].map((n) => [
    `--chart-${n}`,
    "--surface-1",
    3,
    "graphical",
  ]),
  ...[
    "pdf",
    "image",
    "sheet",
    "doc",
    "audio",
    "video",
    "archive",
  ].flatMap((k) => [
    [`--file-${k}`, "--surface-1", 3, "graphical"],
    [`--file-${k}`, "--surface-2", 3, "graphical"],
  ]),
];

let failures = 0;
let skipped = 0;
const rows = [];

for (const [fgName, bgName, min, note] of PAIRS) {
  const bg = parseColor(raw.get(bgName) ?? "");
  const fgRaw = parseColor(raw.get(fgName) ?? "");

  if (!bg || !fgRaw) {
    skipped += 1;
    rows.push(["SKIP", fgName, bgName, "-", min, note ?? ""]);
    continue;
  }

  const value = ratio(over(fgRaw, bg), bg);
  const ok = value >= min;
  if (!ok) failures += 1;
  rows.push([
    ok ? "ok" : "FAIL",
    fgName,
    bgName,
    value.toFixed(2),
    min,
    note ?? "",
  ]);
}

const pad = (s, n) => String(s).padEnd(n);
for (const [status, fg, bg, value, min, note] of rows) {
  if (status === "ok" && !process.env.VERBOSE) continue;
  console.log(
    `${pad(status, 5)} ${pad(fg, 28)} on ${pad(bg, 14)} ${pad(value, 7)} (min ${pad(min, 4)}) ${note}`,
  );
}

console.log(
  `\n${rows.length} pairs · ${rows.length - failures - skipped} pass · ${failures} fail · ${skipped} skipped`,
);
if (skipped) console.log("(re-run with VERBOSE=1 to see passing pairs)");

process.exit(failures > 0 ? 1 : 0);
