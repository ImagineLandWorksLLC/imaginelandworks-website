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
      description: `Land clearing, excavation & site prep across ${city.name}, beyond our core Polk County cities. Licensed & insured. Call to see if we can reach your project.`,
    };
  }
  const where = city.county ? `${city.name}, ${city.county}, FL` : `${city.name}, FL`;
  return {
    title: `Land Clearing in ${city.name}, FL`,
    description: `Land clearing, excavation & site prep in ${where}. Locally owned, licensed & insured. Free estimates from Imagine Land Works.`,
  };
}
