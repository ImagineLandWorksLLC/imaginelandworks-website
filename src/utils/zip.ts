import type { ZipEntry } from "@data/serviceZips";

export type ZipStatus =
  | { kind: "invalid" }
  | { kind: "served"; cityName: string; citySlug: string }
  | { kind: "likely" }
  | { kind: "unknown" };

/** The ZIP rules for the whole site: known ZIP, then 33x/34x "likely", otherwise unknown. */
export function checkZip(zip: string, zips: ZipEntry[]): ZipStatus {
  const z = zip.trim();
  if (!/^\d{5}$/.test(z)) return { kind: "invalid" };
  const match = zips.find((e) => e.zip === z);
  if (match) return { kind: "served", cityName: match.cityName, citySlug: match.citySlug };
  const prefix = z.slice(0, 2);
  return prefix === "33" || prefix === "34" ? { kind: "likely" } : { kind: "unknown" };
}

/**
 * What to tell the visitor. Every result names the ZIP, so checking a second ZIP in the same
 * city still changes the text and is read out. A ZIP outside the listed areas is not an error,
 * and we do not promise to cover it.
 */
export function zipMessage(status: ZipStatus, zip: string): string {
  switch (status.kind) {
    case "invalid":
      return "Enter all 5 digits of the ZIP code, for example 33801.";
    case "served":
      return `Yes, we serve ${status.cityName} (${zip}).`;
    case "likely":
      return `ZIP code ${zip} isn't on our regular list, but we may travel there depending on the size of the job.`;
    case "unknown":
      return `ZIP code ${zip} is outside our listed service areas. Contact us to confirm whether we can serve your property.`;
  }
}
