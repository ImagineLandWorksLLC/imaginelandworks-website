import { globSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain script without types
import { stripMetadata } from "../scripts/strip-photo-location.mjs";

const root = resolve(__dirname, "..");

/** True when any Exif block in the file, including one in a second embedded photo, has a GPS section (tag 0x8825). */
function hasGps(file: Buffer): boolean {
  for (
    let at = file.indexOf("Exif\0\0", 0, "latin1");
    at >= 0;
    at = file.indexOf("Exif\0\0", at + 6, "latin1")
  ) {
    const tiff = file.subarray(at + 6);
    const order = tiff.toString("latin1", 0, 2);
    if (order !== "II" && order !== "MM") continue;
    const u16 = (o: number) => (order === "II" ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
    const ifd = order === "II" ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
    if (Array.from({ length: u16(ifd) }, (_, i) => u16(ifd + 2 + i * 12)).includes(0x8825))
      return true;
  }
  return false;
}

/** A tiny JPEG segment list: enough structure for the script, not a real picture. */
const segment = (marker: number, body: Buffer) =>
  Buffer.concat([
    Buffer.from([0xff, marker, (body.length + 2) >> 8, (body.length + 2) & 255]),
    body,
  ]);
const gpsExif = segment(
  0xe1,
  Buffer.concat([
    Buffer.from("Exif\0\0", "latin1"),
    Buffer.from([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 2]),
    Buffer.from([0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0]),
    Buffer.from([0x88, 0x25, 0, 4, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]),
  ])
);
const scan = Buffer.concat([
  segment(0xda, Buffer.from([1, 2, 3])),
  Buffer.from([9, 0xff, 0, 0xff, 0xd0, 9]),
]);
const start = Buffer.from([0xff, 0xd8]);
const end = Buffer.from([0xff, 0xd9]);

describe("photo privacy", () => {
  it("no photo in the public repository says where it was taken", () => {
    const photos = globSync("{src/assets,public}/**/*.{jpg,jpeg,JPG,JPEG}", { cwd: root });
    expect(photos.length).toBeGreaterThan(20);
    // Fix with: node scripts/strip-photo-location.mjs <file>
    expect(photos.filter((p) => hasGps(readFileSync(resolve(root, p))))).toEqual([]);
  });

  it("the clean-up script removes every place a location can hide, and keeps the rotation", () => {
    const photo = Buffer.concat([
      start,
      Buffer.from([0xff]),
      gpsExif,
      segment(0xfe, Buffer.from("27.9N 81.9W")),
      scan,
      end,
    ]);
    const withSecondCopy = Buffer.concat([photo, start, gpsExif, scan, end]);
    expect(hasGps(withSecondCopy)).toBe(true);
    const clean = stripMetadata(withSecondCopy);
    expect(hasGps(clean)).toBe(false);
    expect(clean.includes("81.9W")).toBe(false);
    expect(clean.subarray(-scan.length - 2)).toEqual(Buffer.concat([scan, end]));
    expect(clean.includes(Buffer.from([0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6]))).toBe(true);
  });

  it("the clean-up script refuses a file it can't read", () => {
    expect(() => stripMetadata(Buffer.from("not a photo"))).toThrow(/not a JPEG/);
    expect(() => stripMetadata(Buffer.concat([start, scan]))).toThrow(/cut short/);
  });
});
