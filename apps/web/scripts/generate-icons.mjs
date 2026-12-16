#!/usr/bin/env node
/**
 * Builds the favicon, Apple touch icon, PWA icons and the email logo from the
 * same logo the boot splash renders (components/icons/logo.tsx), using the --brand-logo
 * colours from the shared theme so every icon matches the in-app loader.
 *
 * Run it after changing the logo or its colours:
 *
 *   node scripts/generate-icons.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const theme = readFileSync(
  resolve(root, "../../packages/ui/src/styles/theme.css"),
  "utf8",
);

const token = (name) => {
  const match = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{3,8})`).exec(theme);
  if (!match) throw new Error(`Missing ${name} in theme.css`);
  return match[1];
};

const plate = token("--brand-logo");
const ink = token("--brand-logo-foreground");

const glyph = `
  <path d="M 112 124 L 112 94 L 80 94 L 128 46 L 176 94 L 144 94 L 144 124 Z" fill="${ink}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
  <rect x="56" y="144" width="144" height="52" rx="20" fill="none" stroke="${ink}" stroke-width="14"/>
  <circle cx="88" cy="170" r="7" fill="${ink}"/>
  <circle cx="114" cy="170" r="7" fill="${ink}"/>`;

const logoSvg = ({ rounded, scale = 1 }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect width="256" height="256"${rounded ? ' rx="60"' : ""} fill="${plate}"/>
  <g transform="translate(128 128) scale(${scale}) translate(-128 -128)">${glyph}
  </g>
</svg>
`;

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: Math.max(72, (72 * size) / 256) * 4 })
    .resize(size, size)
    .png()
    .toBuffer();

const toIco = (images) => {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
};

const rounded = logoSvg({ rounded: true });
const square = logoSvg({ rounded: false });
const maskable = logoSvg({ rounded: false, scale: 0.8 });

const write = (path, data) => {
  const target = resolve(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
  console.log(`wrote ${path}`);
};

write("app/icon.svg", rounded);
write(
  "app/favicon.ico",
  toIco(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({ size, data: await png(rounded, size) })),
    ),
  ),
);
write("app/apple-icon.png", await png(square, 180));
write("public/icons/icon-192.png", await png(rounded, 192));
write("public/icons/icon-512.png", await png(rounded, 512));
write("public/icons/maskable-512.png", await png(maskable, 512));
write("public/logo.svg", rounded);
write("public/logo.png", await png(rounded, 120));
