// Removes camera metadata (including GPS position) from JPEGs without re-encoding them. Only the
// rotation flag is kept. Run on new photos before committing: the repository is public.
//   node scripts/strip-photo-location.mjs src/assets/images/services/<service>/gallery/*.jpg
import { readFileSync, writeFileSync } from "node:fs";

const isExif = (b, at) => b[at + 1] === 0xe1 && b.toString("latin1", at + 4, at + 8) === "Exif";

function orientation(tiff) {
  const le = tiff.toString("latin1", 0, 2) === "II";
  const u16 = (o) => (le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
  const ifd = le ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
  for (let i = 0; i < u16(ifd); i++)
    if (u16(ifd + 2 + i * 12) === 0x0112) return u16(ifd + 10 + i * 12);
  return 1;
}

/** A complete Exif block holding nothing but the rotation flag. */
function minimalExif(turn) {
  const tiff = Buffer.from([
    0x4d,
    0x4d,
    0,
    42,
    0,
    0,
    0,
    8,
    0,
    1,
    0x01,
    0x12,
    0,
    3,
    0,
    0,
    0,
    1,
    0,
    turn,
    0,
    0,
    0,
    0,
    0,
    0,
  ]);
  const body = Buffer.concat([Buffer.from("Exif\0\0", "latin1"), tiff]);
  return Buffer.concat([Buffer.from([0xff, 0xe1, 0, body.length + 2]), body]);
}

for (const file of process.argv.slice(2)) {
  const jpg = readFileSync(file);
  if (jpg.readUInt16BE(0) !== 0xffd8) {
    console.log(`skipped (not a JPEG): ${file}`);
    continue;
  }
  const keep = [jpg.subarray(0, 2)];
  let turn = 1;
  let at = 2;
  while (jpg[at] === 0xff && jpg[at + 1] !== 0xda) {
    const end = at + 2 + jpg.readUInt16BE(at + 2);
    if (isExif(jpg, at)) turn = orientation(jpg.subarray(at + 10, end));
    // APP1 is Exif or XMP, APP13 is Photoshop/IPTC: all can hold a location. APP2 (color) stays.
    if (jpg[at + 1] !== 0xe1 && jpg[at + 1] !== 0xed) keep.push(jpg.subarray(at, end));
    at = end;
  }
  if (turn !== 1) keep.splice(1, 0, minimalExif(turn));
  writeFileSync(file, Buffer.concat([...keep, jpg.subarray(at)]));
  console.log(`cleaned: ${file}`);
}
