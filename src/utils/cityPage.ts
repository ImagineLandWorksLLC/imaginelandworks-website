import type { Service } from "@data/services";
import type { ServiceCity } from "@data/serviceArea";

/**
 * Services for a city page: the city's `featuredServices` first, in the order
 * given, then the rest in their usual order. Throws on an unknown anchor so a
 * typo fails the build instead of silently dropping a service.
 */
export function orderServicesForCity(services: Service[], city: Pick<ServiceCity, "slug" | "featuredServices">): Service[] {
  const featured = city.featuredServices ?? [];
  const byAnchor = new Map(services.map((s) => [s.anchor, s]));
  for (const anchor of featured) {
    if (!byAnchor.has(anchor)) {
      throw new Error(`serviceArea.ts: city "${city.slug}" features unknown service "${anchor}"`);
    }
  }
  return [
    ...featured.map((anchor) => byAnchor.get(anchor)!),
    ...services.filter((s) => !featured.includes(s.anchor)),
  ];
}

/** SEO title and description for a city or region page (SEO.astro appends the brand). */
export function citySeo(city: Pick<ServiceCity, "name" | "county" | "region">) {
  if (city.region) {
    return {
      title: `Land Clearing Across ${city.name}`,
      description: `Land clearing, excavation & site prep across ${city.name}, beyond our core Polk County cities. Insured. Call to see if we can reach your project.`,
    };
  }
  const where = city.county ? `${city.name}, ${city.county}, FL` : `${city.name}, FL`;
  return {
    // Lakeland differs from the land-clearing service page, which already targets this phrase.
    title: city.name === "Lakeland" ? "Land Clearing & Site Work, Lakeland FL" : `Land Clearing in ${city.name}, FL`,
    description: city.name === "Lakeland"
      ? "Land clearing, excavation, site prep and bush hogging from a company based in Lakeland, FL. See which services fit your property and get a free estimate."
      : `Land clearing, excavation & site prep in ${where}. Locally owned and insured. Free estimates from Imagine Land Works.`,
  };
}

/** Great-circle distance in miles between two lat/lng points. */
export function distanceMiles(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 3958.8;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * The closest other service-area cities (by map coordinates), for "nearby areas" links.
 * Regions (e.g. "Central Florida") are never included, and a region page gets none.
 */
export function nearbyCities<T extends Pick<ServiceCity, "slug" | "lat" | "lng" | "region">>(
  city: T,
  cities: T[],
  count = 3,
): T[] {
  if (city.region) return [];
  return cities
    .filter((c) => c.slug !== city.slug && !c.region)
    .map((c) => ({ c, d: distanceMiles(city, c) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, count)
    .map(({ c }) => c);
}
