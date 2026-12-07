// Generates small favicon, touch-icon and logo files from the full-size brand sources.
// The sources (public/favicon.svg at ~2 MB, public/images/ImagineLandWorks.png at ~1.2 MB) are too
// heavy to serve directly. Run after changing either source: `node scripts/generate-icons.mjs`.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const at = (p) => resolve(root, p);

const ICON_SOURCE = at("public/favicon.svg");
const LOGO_SOURCE = at("public/images/ImagineLandWorks.png");

async function png(src, size, out) {
  const buf = await sharp(src, { density: 72 })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, buf);
  return buf;
}

/** Wrap one PNG in an ICO container (PNG-in-ICO is supported by every current browser). */
function icoFromPng(pngBuf, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2); // palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(header.length + entry.length, 12);
  return Buffer.concat([header, entry, pngBuf]);
}

const ico32 = await png(ICON_SOURCE, 32, at("public/favicon-32.png"));
await writeFile(at("public/favicon.ico"), icoFromPng(ico32, 32));
await png(ICON_SOURCE, 192, at("public/favicon-192.png"));
await png(ICON_SOURCE, 180, at("public/apple-touch-icon.png"));

// Logo for structured data (Google wants at least 112px; 512px is plenty).
await sharp(LOGO_SOURCE)
  .resize(512, 512, { fit: "inside" })
  .png({ compressionLevel: 9, palette: true })
  .toFile(at("public/images/ImagineLandWorks-512.png"));

// Footer logo source for astro:assets (rendered at 256px wide, so 768px covers 3x screens).
await sharp(LOGO_SOURCE)
  .resize({ width: 768, withoutEnlargement: true })
  .png({ compressionLevel: 9 })
  .toFile(at("src/assets/images/logo-full.png"));

console.log("icons and logos generated");
