import { globSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");

/** True when a JPEG's Exif block points to a GPS section (tag 0x8825). */
function hasGps(file: Buffer): boolean {
  const at = file.subarray(0, 200_000).indexOf("Exif\0\0", 0, "latin1");
  if (at < 0) return false;
  const tiff = file.subarray(at + 6);
  const le = tiff.toString("latin1", 0, 2) === "II";
  const u16 = (o: number) => (le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
  const ifd = le ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
  return Array.from({ length: u16(ifd) }, (_, i) => u16(ifd + 2 + i * 12)).includes(0x8825);
}

describe("photo privacy", () => {
  it("no photo in the public repository says where it was taken", () => {
    const photos = globSync("{src/assets,public}/**/*.{jpg,jpeg,JPG,JPEG}", { cwd: root });
    expect(photos.length).toBeGreaterThan(20);
    // Fix with: node scripts/strip-photo-location.mjs <file>
    expect(photos.filter((p) => hasGps(readFileSync(resolve(root, p))))).toEqual([]);
  });
});
