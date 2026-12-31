import type { EstimateService } from "@data/estimator";
import { accessOptions, labelFor, terrainOptions, vegetationOptions } from "@data/projectOptions";
import type { Access, Terrain, Vegetation } from "@data/projectOptions";

export interface EstimateInput {
  acres?: number;
  vegetation?: Vegetation;
  terrain?: Terrain;
  access?: Access;
  /** Whether debris needs to be hauled away. */
  haulDebris?: boolean;
  zip?: string;
}

export type EstimateResult =
  | {
      kind: "range";
      low: number;
      high: number;
      serviceLabel: string;
      acres: number;
      factors: string[];
      exclusions: string[];
      /** The minimum project charge sets this range, not the size. */
      atMinimum: boolean;
    }
  | { kind: "custom"; serviceLabel: string; reason: string; factors: string[] }
  | { kind: "invalid"; errors: Partial<Record<"acres" | "zip", string>> };

/**
 * Shown wherever a dollar figure appears (calculator and service pages).
 * tests/compliance.test.ts fails if a page shows a price without it.
 */
export const ESTIMATE_DISCLAIMER =
  "These figures are preliminary planning estimates based on typical jobs. They are not a quote, a binding offer, or approval to start work. Your final price depends on site conditions, access, vegetation, disposal costs, permits, and the agreed scope. Stump work, grading, hauling, disposal, and fill are included only when your written estimate lists them.";

export const CUSTOM_ESTIMATE_LABEL = "Request a custom estimate";

const BASE_FACTORS = [
  "Vegetation type and density",
  "Terrain, slope, and wet or soft ground",
  "Equipment access to the work area",
  "Debris hauling and disposal",
];

const EXCLUSIONS = [
  "Permits, surveys, or engineering",
  "Debris hauling or disposal unless included in your written estimate",
  "Stump grinding, grading, fill, or seeding unless included in your written estimate",
];

const ZIP_RE = /^\d{5}$/;

/** Factors that apply to this particular job, based on what the visitor told us. */
export function describeFactors(input: EstimateInput, service?: Pick<EstimateService, "usesAcreage">): string[] {
  // Trees, concrete, digging and ponds are not priced by what grows on the lot.
  const factors =
    service && !service.usesAcreage
      ? ["Size and scope of the work", ...BASE_FACTORS.slice(1)]
      : [...BASE_FACTORS];
  const specific: string[] = [];
  const veg = labelFor(vegetationOptions, input.vegetation);
  const terrain = labelFor(terrainOptions, input.terrain);
  const access = labelFor(accessOptions, input.access);
  if (input.vegetation === "dense" && service?.usesAcreage !== false) specific.push(`Dense vegetation (${veg}) may increase the price`);
  if (input.terrain && input.terrain !== "flat") specific.push(`${terrain} terrain may increase the price`);
  if (input.access === "limited") specific.push(`Limited access (${access}) may increase the price`);
  if (input.haulDebris) specific.push("Debris hauling was requested and may be priced separately");
  return [...specific, ...factors];
}

export function validateEstimateInput(
  service: EstimateService,
  input: EstimateInput,
): Partial<Record<"acres" | "zip", string>> {
  const errors: Partial<Record<"acres" | "zip", string>> = {};
  if (service.usesAcreage) {
    const a = input.acres;
    if (a === undefined || !Number.isFinite(a) || a <= 0) {
      errors.acres = "Enter the approximate size of your property in acres.";
    } else if (a < service.minAcres) {
      errors.acres = `The smallest size we can estimate online is ${formatAcreage(service.minAcres)}.`;
    }
  }
  if (input.zip !== undefined && input.zip !== "" && !ZIP_RE.test(input.zip.trim())) {
    errors.zip = "Enter a valid 5-digit ZIP code.";
  }
  return errors;
}

/**
 * Pure pricing function. Never returns a $0 or NaN range: services without
 * approved pricing, and jobs outside the supported size, return `custom`.
 * The ZIP code never changes the price, so a missing or half-typed ZIP never blocks a result;
 * `validateEstimateInput` still reports a malformed ZIP for the form to show.
 */
export function calculateEstimate(service: EstimateService, input: EstimateInput): EstimateResult {
  const { zip: _zip, ...priced } = validateEstimateInput(service, input);
  if (Object.keys(priced).length > 0) return { kind: "invalid", errors: priced };

  const factors = describeFactors(input, service);

  if (service.pricingStatus !== "approved") {
    return {
      kind: "custom",
      serviceLabel: service.label,
      reason: service.customReason ?? "This service is priced after we review your project.",
      factors,
    };
  }

  const acres = input.acres as number;
  if (acres > service.maxAcres) {
    return {
      kind: "custom",
      serviceLabel: service.label,
      reason: `Projects over ${service.maxAcres} acres are priced individually.`,
      factors,
    };
  }

  const low = Math.max(service.ratePerAcreLow * acres, service.minLow);
  const high = Math.max(service.ratePerAcreHigh * acres, service.minHigh);

  // Defensive: misconfigured rates must never surface as a valid-looking quote.
  if (!Number.isFinite(low) || !Number.isFinite(high) || low <= 0 || high <= 0 || high < low) {
    return {
      kind: "custom",
      serviceLabel: service.label,
      reason: "We need to review your project before giving a number.",
      factors,
    };
  }

  const atMinimum = low > service.ratePerAcreLow * acres || high > service.ratePerAcreHigh * acres;
  return { kind: "range", low, high, serviceLabel: service.label, acres, factors, exclusions: EXCLUSIONS, atMinimum };
}

export const formatMoney = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** "1 acre", "0.5 acres", "2.25 acres" (no trailing zeros). */
export function formatAcreage(a: number): string {
  const n = Number(a.toFixed(2));
  return `${n} acre${n === 1 ? "" : "s"}`;
}

/** Display text for a result, shared by the server-rendered and client-updated views. */
export function describeResult(result: EstimateResult): { headline: string; note: string } {
  switch (result.kind) {
    case "range":
      return {
        headline: `${formatMoney(result.low)}–${formatMoney(result.high)}`,
        note: result.atMinimum
          ? "Preliminary planning range. At this size, our minimum charge for a job sets the price."
          : "Preliminary planning range for a typical job of this size.",
      };
    case "custom":
      return { headline: CUSTOM_ESTIMATE_LABEL, note: result.reason };
    case "invalid":
      return { headline: "Check your entries", note: Object.values(result.errors).join(" ") };
  }
}
