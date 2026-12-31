export interface ServiceCity {
  name: string;
  slug: string;
  county?: string;
  /** Short paragraph used on the city landing page intro */
  blurb: string;
  /** WGS-84 coordinates for the map marker */
  lat: number;
  lng: number;
  /** Whether to show a pin on the service area map. Defaults to true. */
  showOnMap?: boolean;
  /** A region rather than a city (e.g. "Central Florida"): no ", FL" suffix, no City in areaServed. */
  region?: boolean;

  // Local content: owner-supplied, never invented. Each renders only when set.
  // See the city checklist in docs/content-backlog.md.
  /** One or two paragraphs on local conditions and typical properties in this city. */
  localIntro?: string;
  /** The kinds of jobs most common here, e.g. "Clearing 1–5 acre homesites". */
  typicalJobs?: string[];
  /** Service anchors (from services.ts) to list first on this city's page. */
  featuredServices?: string[];
  /** Owner-supplied drive time or distance from Lakeland, e.g. "About 20 minutes from Lakeland". */
  travelNote?: string;
}

export const serviceCities: ServiceCity[] = [
  {
    name: "Lakeland",
    slug: "lakeland",
    county: "Polk County",
    lat: 28.0395,
    lng: -81.9498,
    blurb:
      "Imagine Land Works is based in Lakeland. We handle land clearing, excavation and site preparation on residential lots and rural parcels.",
  },
  {
    name: "Auburndale",
    slug: "auburndale",
    county: "Polk County",
    lat: 28.0656,
    lng: -81.7892,
    blurb:
      "We clear and prepare lots in Auburndale for new homes and commercial pads, and clean up storm damage.",
  },
  {
    name: "Winter Haven",
    slug: "winter-haven",
    county: "Polk County",
    lat: 28.0222,
    lng: -81.7329,
    blurb:
      "We offer land clearing, pond cleaning and residential site prep around Winter Haven. Work near lakes and wetlands may need review by the county or state first.",
  },
  {
    name: "Bartow",
    slug: "bartow",
    county: "Polk County",
    lat: 27.8967,
    lng: -81.8432,
    blurb:
      "We handle land clearing, concrete removal and excavation in Bartow and the surrounding Polk County communities.",
  },
  {
    name: "Polk City",
    slug: "polk-city",
    county: "Polk County",
    lat: 28.1722,
    lng: -81.8249,
    blurb:
      "We bush hog, mulch and clear land around Polk City: pastures, overgrown acreage and sites for farm or recreational use.",
  },
  {
    name: "Mulberry",
    slug: "mulberry",
    county: "Polk County",
    lat: 27.8956,
    lng: -81.9731,
    blurb:
      "We offer land clearing and site preparation in and around Mulberry.",
  },
  {
    name: "Plant City",
    slug: "plant-city",
    county: "Hillsborough County",
    lat: 28.0194,
    lng: -82.1142,
    blurb:
      "Plant City is just over the Hillsborough County line and within our service area. We offer land clearing, excavation and site preparation there.",
  },
  {
    name: "Haines City",
    slug: "haines-city",
    county: "Polk County",
    lat: 28.1139,
    lng: -81.6273,
    blurb:
      "In and around Haines City, in northeast Polk County, we offer land clearing, lot grading, stump removal and site preparation.",
  },
  {
    name: "Lake Wales",
    slug: "lake-wales",
    county: "Polk County",
    lat: 27.9014,
    lng: -81.5859,
    blurb:
      "We serve property owners and builders in Lake Wales and east Polk County with land clearing, forestry mulching, site preparation and excavation.",
  },
  {
    name: "Central Florida",
    slug: "central-florida",
    county: undefined,
    lat: 28.6,
    lng: -82.4,
    showOnMap: false,
    region: true,
    blurb:
      "Outside our listed Polk County cities? We travel for some jobs, depending on size. Call and tell us where the property is.",
  },
];
