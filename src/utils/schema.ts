import { contact } from "@data/contact";
import { serviceCities } from "@data/serviceArea";
import type { ServiceCity } from "@data/serviceArea";

/** Site origin — mirrors the `site` value in astro.config.mjs. */
export const SITE_URL = "https://imaginelandworks.com";

export interface BreadcrumbItem {
  name: string;
  /** Full URL for this item. Omit for the current (last) page. */
  item?: string;
}

/**
 * Build a Schema.org BreadcrumbList object.
 *
 * @example
 * buildBreadcrumbSchema([
 *   { name: "Home",     item: `${SITE_URL}/` },
 *   { name: "Services", item: `${SITE_URL}/services` },
 *   { name: "Land Clearing" },           // last crumb — no item URL
 * ])
 */
export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      ...(crumb.item ? { item: crumb.item } : {}),
    })),
  };
}

/** Build a VideoObject for a self-hosted clip. `url` and `thumbnail` are site-relative. */
export function buildVideoSchema(video: {
  title: string;
  description: string;
  uploadDate: string;
  duration: string;
  url: string;
  thumbnail: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    thumbnailUrl: new URL(video.thumbnail, SITE_URL).href,
    contentUrl: new URL(video.url, SITE_URL).href,
    uploadDate: video.uploadDate,
    duration: video.duration,
  };
}

/** Stable @id so every page's LocalBusiness node refers to the same entity. */
export const BUSINESS_ID = `${SITE_URL}/#business`;

const BUSINESS_DESCRIPTION =
  "Imagine Land Works provides professional land clearing, excavation, site preparation, concrete removal, and more across Lakeland and Polk County, FL.";

/** Logo for structured data (a 512px copy; the full-size PNG is over 1 MB). */
export const LOGO_URL = `${SITE_URL}/images/ImagineLandWorks-512.png`;

/**
 * Build the LocalBusiness node. NAP, hours, and social links come from contact.ts,
 * and service areas from serviceArea.ts, so no page needs to hand-write its own copy.
 *
 * Pass `city` on a city page to limit areaServed to that city (and its county).
 * A region page (`city.region`) gets a single AdministrativeArea instead.
 *
 * This is a service-area business: the Lakeland address is mailing-only, so the node gives
 * city/state/ZIP without a street address or map coordinates, and areaServed carries the
 * coverage. There is deliberately no aggregateRating/review markup: ratings drawn from the
 * site's own testimonials are self-serving and not eligible for review rich results.
 */
export function buildLocalBusinessSchema(opts: { city?: ServiceCity } = {}) {
  const { city } = opts;

  const areaServed = city?.region
    ? [{ "@type": "AdministrativeArea", name: city.name }]
    : city
    ? [
        {
          "@type": "City",
          name: city.name,
          geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng },
        },
        ...(city.county ? [{ "@type": "AdministrativeArea", name: city.county }] : []),
      ]
    : serviceCities.filter((c) => c.showOnMap !== false).map((c) => ({ "@type": "City", name: c.name }));

  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "LandscapingBusiness"],
    "@id": BUSINESS_ID,
    name: "Imagine Land Works",
    legalName: contact.legalName,
    url: `${SITE_URL}/`,
    telephone: `+1${contact.phone.raw}`,
    email: contact.email,
    image: LOGO_URL,
    logo: LOGO_URL,
    description: BUSINESS_DESCRIPTION,
    foundingDate: String(contact.founding),
    address: {
      "@type": "PostalAddress",
      addressLocality: contact.address.city,
      addressRegion: contact.address.state,
      postalCode: contact.address.zip,
      addressCountry: "US",
    },
    openingHoursSpecification: contact.hours.flatMap((h) =>
      h.schema ? [{ "@type": "OpeningHoursSpecification", ...h.schema }] : []
    ),
    areaServed,
    sameAs: contact.social.map((s) => s.href),
  };
}
