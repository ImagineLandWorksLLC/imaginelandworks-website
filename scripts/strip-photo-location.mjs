// Removes camera metadata (including GPS position) from JPEGs without re-encoding them. Only the
// rotation flag and color profile are kept, and anything stored after the photo (such as a second
// embedded copy) is dropped. Run on new photos before committing: the repository is public.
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

/** Only what is needed to draw the photo: JFIF, the color profile and Adobe's color flag. */
const keepSegment = (marker, body) =>
  marker === 0xe0 ||
  marker === 0xee ||
  (marker === 0xe2 && body.toString("latin1", 0, 11) === "ICC_PROFILE") ||
  !((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe); // other app data, comments

export function stripMetadata(jpg) {
  if (jpg.readUInt16BE(0) !== 0xffd8) throw new Error("not a JPEG");
  const keep = [];
  let turn = 1;
  let at = 2;
  for (;;) {
    if (jpg[at] !== 0xff) throw new Error(`unexpected data at byte ${at}`);
    while (jpg[at + 1] === 0xff) at++; // fill bytes
    const marker = jpg[at + 1];
    if (marker === 0xd9) break;
    let end = at + 2 + jpg.readUInt16BE(at + 2);
    if (isExif(jpg, at)) turn = orientation(jpg.subarray(at + 10, end));
    // Image data follows a scan header, up to the next real marker.
    if (marker === 0xda) {
      while (
        !(
          jpg[end] === 0xff &&
          jpg[end + 1] !== 0 &&
          !(jpg[end + 1] >= 0xd0 && jpg[end + 1] <= 0xd7)
        )
      ) {
        if (++end >= jpg.length) throw new Error("the file is cut short");
      }
    }
    if (keepSegment(marker, jpg.subarray(at + 4, end))) keep.push(jpg.subarray(at, end));
    at = end;
  }
  const exif = turn === 1 ? [] : [minimalExif(turn)];
  return Buffer.concat([Buffer.from([0xff, 0xd8]), ...exif, ...keep, Buffer.from([0xff, 0xd9])]);
}

for (const file of process.argv[1]?.endsWith("strip-photo-location.mjs")
  ? process.argv.slice(2)
  : []) {
  try {
    writeFileSync(file, stripMetadata(readFileSync(file)));
    console.log(`cleaned: ${file}`);
  } catch (error) {
    console.error(`NOT cleaned (${error.message}): ${file}`);
    process.exitCode = 1;
  }
}
