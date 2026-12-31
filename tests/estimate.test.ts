import { describe, expect, it } from "vitest";
import { estimateServices, getEstimateService } from "@data/estimator";
import {
  calculateEstimate,
  describeResult,
  ESTIMATE_DISCLAIMER,
  formatAcreage,
  formatMoney,
  validateEstimateInput,
} from "@utils/estimate";

const svc = (slug: string) => getEstimateService(slug)!;

describe("calculateEstimate", () => {
  it("computes a range for an approved service", () => {
    const r = calculateEstimate(svc("land-clearing"), { acres: 2 });
    expect(r).toMatchObject({ kind: "range", low: 9000, high: 16000 });
  });

  it("applies the minimum project charge for small lots", () => {
    const r = calculateEstimate(svc("land-clearing"), { acres: 0.25 });
    expect(r).toMatchObject({ kind: "range", low: 2500, high: 4000 });
  });

  it("says when the minimum charge, not the size, sets the price", () => {
    const small = calculateEstimate(svc("land-clearing"), { acres: 0.25 });
    expect(small).toMatchObject({ kind: "range", atMinimum: true });
    expect(describeResult(small).note).toMatch(/minimum charge/);
    const large = calculateEstimate(svc("land-clearing"), { acres: 2 });
    expect(large).toMatchObject({ kind: "range", atMinimum: false });
    expect(describeResult(large).note).not.toMatch(/minimum charge/);
  });

  it("does not list vegetation as a price factor for services priced by scope", () => {
    const r = calculateEstimate(svc("excavation"), { vegetation: "dense" });
    if (r.kind !== "custom") throw new Error("expected custom");
    expect(r.factors[0]).toBe("Size and scope of the work");
    expect(r.factors.join(" ")).not.toMatch(/vegetation/i);
  });

  it("explains how the three priced services differ", () => {
    for (const s of estimateServices.filter((s) => s.pricingStatus === "approved")) expect(s.explain).toBeTruthy();
  });

  it("never returns a $0 or NaN range for any service and acreage", () => {
    for (const s of estimateServices) {
      for (const acres of [0.25, 1, 5, 10, 12, 50]) {
        const r = calculateEstimate(s, { acres });
        if (r.kind === "range") {
          expect(r.low).toBeGreaterThan(0);
          expect(r.high).toBeGreaterThanOrEqual(r.low);
          expect(Number.isFinite(r.low) && Number.isFinite(r.high)).toBe(true);
        }
      }
    }
  });

  it("only shows dollar ranges for owner-approved services", () => {
    const approved = estimateServices.filter((s) => s.pricingStatus === "approved").map((s) => s.slug);
    expect(approved.sort()).toEqual(["bush-hogging", "land-clearing", "mulching"]);
    for (const s of estimateServices.filter((s) => s.pricingStatus !== "approved")) {
      expect(calculateEstimate(s, { acres: 1 }).kind).toBe("custom");
    }
  });

  it("returns a custom estimate for jobs above the supported size", () => {
    const r = calculateEstimate(svc("land-clearing"), { acres: 25 });
    expect(r.kind).toBe("custom");
    expect(describeResult(r).headline).toBe("Request a custom estimate");
  });

  it.each([0, -1, NaN, Infinity, undefined])("rejects invalid acreage %s", (acres) => {
    const r = calculateEstimate(svc("mulching"), { acres: acres as number });
    expect(r.kind).toBe("invalid");
    if (r.kind === "invalid") expect(r.errors.acres).toBeTruthy();
  });

  it("rejects acreage below the minimum", () => {
    expect(calculateEstimate(svc("mulching"), { acres: 0.1 }).kind).toBe("invalid");
  });

  it("validates ZIP codes", () => {
    // A half-typed or malformed ZIP is reported but never hides the price (ZIP doesn't affect it).
    expect(validateEstimateInput(svc("mulching"), { acres: 1, zip: "1234" })).toHaveProperty("zip");
    expect(calculateEstimate(svc("mulching"), { acres: 1, zip: "1234" }).kind).toBe("range");
    expect(calculateEstimate(svc("mulching"), { acres: 1, zip: "33811" }).kind).toBe("range");
    expect(calculateEstimate(svc("mulching"), { acres: 1, zip: "" }).kind).toBe("range");
  });

  it("does not require acreage for services that do not use it", () => {
    expect(calculateEstimate(svc("excavation"), {}).kind).toBe("custom");
  });

  it("does not change the price based on site details (no approved multipliers)", () => {
    const base = calculateEstimate(svc("land-clearing"), { acres: 3 });
    const detailed = calculateEstimate(svc("land-clearing"), {
      acres: 3,
      vegetation: "dense",
      terrain: "wet",
      access: "limited",
      haulDebris: true,
    });
    expect(base.kind).toBe("range");
    expect(detailed).toMatchObject({
      kind: "range",
      low: (base as { low: number }).low,
      high: (base as { high: number }).high,
    });
  });

  it("lists the visitor's conditions as price factors", () => {
    const r = calculateEstimate(svc("land-clearing"), { acres: 1, vegetation: "dense", haulDebris: true });
    if (r.kind !== "range") throw new Error("expected range");
    expect(r.factors.join(" ")).toMatch(/Dense vegetation/);
    expect(r.factors.join(" ")).toMatch(/Debris hauling/);
    expect(r.exclusions.length).toBeGreaterThan(0);
  });

  it("states the estimate is not a quote", () => {
    expect(ESTIMATE_DISCLAIMER).toMatch(/not a quote/);
  });
});

describe("formatting", () => {
  it("formats acreage without trailing zeros and with the right plural", () => {
    expect(formatAcreage(1)).toBe("1 acre");
    expect(formatAcreage(0.5)).toBe("0.5 acres");
    expect(formatAcreage(0.25)).toBe("0.25 acres");
    expect(formatAcreage(2)).toBe("2 acres");
  });

  it("rounds money to whole dollars with separators", () => {
    expect(formatMoney(4500)).toBe("$4,500");
    expect(formatMoney(1234.6)).toBe("$1,235");
  });

  it("words the minimum-size error with a proper acreage", () => {
    const r = calculateEstimate(svc("land-clearing"), { acres: 0.1 });
    expect(r.kind).toBe("invalid");
    expect(describeResult(r).note).toContain("0.25 acres");
  });
});

describe("acreage slider", () => {
  it("routes 'more than the largest size' to a custom estimate", () => {
    const max = svc("land-clearing").maxAcres;
    expect(calculateEstimate(svc("land-clearing"), { acres: max + 0.25 }).kind).toBe("custom");
  });
});
