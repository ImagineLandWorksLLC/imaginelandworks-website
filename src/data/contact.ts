export type SocialKey = "facebook" | "instagram" | "tiktok" | "youtube" | "linkedin" | "google";

export interface SocialLink {
  key: SocialKey;
  label: string;
  href: string;
}

export interface HoursEntry {
  /** Display label, e.g. "Mon – Fri". */
  days: string;
  /** Display hours, or null when closed. */
  hours: string | null;
  /** Schema.org days and 24-hour times for structured data; omitted when closed. */
  schema?: { dayOfWeek: string[]; opens: string; closes: string };
}

const hours: HoursEntry[] = [
  {
    days: "Mon – Fri",
    hours: "7:00 AM – 6:00 PM",
    schema: { dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "18:00" },
  },
  { days: "Saturday", hours: "8:00 AM – 3:00 PM", schema: { dayOfWeek: ["Saturday"], opens: "08:00", closes: "15:00" } },
  { days: "Sunday", hours: null },
];

/**
 * The business's Google Business Profile: the single source for every Google link on the site
 * (testimonial sources, "Read more reviews" buttons, structured-data `sameAs`).
 *
 * The CID is the decimal form of the profile's own Maps ID (0xe1d83edc80b1a7dd), taken from the
 * review link the owner supplied; the URL was checked to open the "Imagine Land Works, LLC" Maps
 * listing with its reviews. Owner to-do: add the Business Profile's "Ask for reviews" link
 * (g.page/r/…/review) as `writeReviewUrl` once supplied (docs/OWNER-DECISIONS.md).
 */
export const googleBusiness = {
  profileUrl: "https://www.google.com/maps?cid=16273826370276141021",
} as const;

const social: SocialLink[] = [
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61582118219528",
  },
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/imagine_landworks_llc_",
  },
  {
    key: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@imaginelandworks",
  },
  {
    key: "google",
    label: "Google Business",
    href: googleBusiness.profileUrl,
  },
];

/**
 * Look up a social profile URL by key. Returns an empty string if the key
 * doesn't exist so callers never need a non-null assertion or fallback `?? ""`.
 */
export function getSocialHref(key: SocialKey): string {
  return social.find((s) => s.key === key)?.href ?? "";
}

export const contact = {
  phone: {
    display: "(813) 690-9943",
    raw: "8136909943",
    /** E.164 `tel:` href: use this for every phone link so dialing works the same everywhere. */
    tel: "tel:+18136909943",
  },
  email: "seth@imaginelandworks.com",
  /** Mailing address only: customers are not received here (owner confirmed 2026-12-07). */
  address: {
    street: "3454 Airfield Dr W",
    city: "Lakeland",
    state: "FL",
    zip: "33811",
    county: "Polk County",
  },
  hours,
  social,
  jobber: {
    clienthubId: "9b1e8ded-a0cb-4ca0-a3d9-cb0bbed65d9e-2746986",
    formUrl:
      "https://clienthub.getjobber.com/client_hubs/9b1e8ded-a0cb-4ca0-a3d9-cb0bbed65d9e/public/work_request/embedded_work_request_form?form_id=2746986",
    workRequestUrl:
      "https://clienthub.getjobber.com/client_hubs/9b1e8ded-a0cb-4ca0-a3d9-cb0bbed65d9e/public/work_request/new",
  },
  founding: 2026,
  legalName: "Imagine Land Works, LLC",
};
