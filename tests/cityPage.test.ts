import { describe, expect, it } from "vitest";
import { services } from "@data/services";
import { serviceCities } from "@data/serviceArea";
import { citySeo, distanceMiles, nearbyCities, orderServicesForCity } from "@utils/cityPage";

describe("orderServicesForCity", () => {
  it("keeps the usual order when a city features nothing", () => {
    expect(orderServicesForCity(services, { slug: "x" })).toEqual(services);
  });

  it("lists featured services first and keeps every service", () => {
    const ordered = orderServicesForCity(services, { slug: "x", featuredServices: ["pond-cleaning", "excavation"] });
    expect(ordered.slice(0, 2).map((s) => s.anchor)).toEqual(["pond-cleaning", "excavation"]);
    expect(ordered).toHaveLength(services.length);
  });

  it("throws on an unknown service anchor", () => {
    expect(() => orderServicesForCity(services, { slug: "x", featuredServices: ["nope"] })).toThrow(/nope/);
  });

  it("accepts every configured city's featured services", () => {
    for (const city of serviceCities) expect(() => orderServicesForCity(services, city)).not.toThrow();
  });
});

describe("citySeo", () => {
  const BRAND_SUFFIX = " | Imagine Land Works".length;

  it("keeps every city title and description within search-result limits", () => {
    for (const city of serviceCities) {
      const { title, description } = citySeo(city);
      expect(title.length + BRAND_SUFFIX, city.slug).toBeLessThanOrEqual(60);
      expect(description.length, city.slug).toBeGreaterThanOrEqual(120);
      expect(description.length, city.slug).toBeLessThanOrEqual(160);
    }
  });

  it("does not add a state suffix to a region", () => {
    const region = serviceCities.find((c) => c.region)!;
    expect(citySeo(region).title).not.toMatch(/, FL/);
  });
});

describe("nearbyCities", () => {
  const find = (slug: string) => serviceCities.find((c) => c.slug === slug)!;

  it("measures distance in miles", () => {
    // Lakeland to Winter Haven is roughly 15 miles in a straight line.
    const d = distanceMiles(find("lakeland"), find("winter-haven"));
    expect(d).toBeGreaterThan(10);
    expect(d).toBeLessThan(20);
  });

  it("returns the closest other cities, never itself or a region", () => {
    for (const city of serviceCities.filter((c) => !c.region)) {
      const near = nearbyCities(city, serviceCities);
      expect(near).toHaveLength(3);
      expect(near.map((c) => c.slug)).not.toContain(city.slug);
      expect(near.some((c) => c.region)).toBe(false);
    }
  });

  it("gives a region page no nearby cities", () => {
    expect(nearbyCities(serviceCities.find((c) => c.region)!, serviceCities)).toEqual([]);
  });
});
