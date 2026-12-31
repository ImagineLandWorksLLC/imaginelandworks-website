import { describe, expect, it } from "vitest";
import { serviceZips } from "@data/serviceZips";
import { checkZip, zipMessage } from "@utils/zip";

const message = (zip: string) => zipMessage(checkZip(zip, serviceZips), zip);

describe("checkZip", () => {
  it("rejects anything but five digits", () => {
    for (const bad of ["", "338", "338011", "3380a", "33801-1234"]) {
      expect(checkZip(bad, serviceZips)).toEqual({ kind: "invalid" });
    }
  });

  it("finds listed ZIPs, ignoring spaces around them", () => {
    expect(checkZip(" 33801 ", serviceZips)).toEqual({
      kind: "served",
      cityName: "Lakeland",
      citySlug: "lakeland",
    });
  });

  it("lists each ZIP once, so a visitor is never told the wrong city", () => {
    const zips = serviceZips.map((z) => z.zip);
    expect(zips.filter((z, i) => zips.indexOf(z) !== i)).toEqual([]);
    expect(checkZip("33830", serviceZips)).toMatchObject({ cityName: "Bartow" });
  });

  it("calls other 33x and 34x ZIPs likely and the rest unknown", () => {
    expect(checkZip("33999", serviceZips).kind).toBe("likely");
    expect(checkZip("34999", serviceZips).kind).toBe("likely");
    expect(checkZip("90210", serviceZips).kind).toBe("unknown");
  });
});

describe("zipMessage", () => {
  it("names the ZIP in every result, so two ZIPs in one city differ", () => {
    for (const zip of ["33801", "33803", "33999", "90210"]) expect(message(zip)).toContain(zip);
    expect(message("33801")).not.toBe(message("33803"));
  });

  it("does not call a ZIP outside our areas invalid or promise to cover it", () => {
    expect(message("90210")).toBe(
      "ZIP code 90210 is outside our listed service areas. Contact us to confirm whether we can serve your property."
    );
  });

  it("says travel depends on the job for unlisted ZIPs in the wider area", () => {
    expect(message("33101")).toBe(
      "ZIP code 33101 isn't on our regular list, but we may travel there depending on the size of the job."
    );
  });

  it("says how to fix an incomplete ZIP", () => {
    expect(message("338")).toBe("Enter all 5 digits of the ZIP code, for example 33801.");
  });
});
