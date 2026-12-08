import { contact } from "./contact";

/** Contact details for the legal pages, derived from contact.ts so the two cannot drift. */
export const legalContact = {
  name: "Imagine Land Works",
  legalName: contact.legalName,
  location: `${contact.address.city}, Florida`,
  email: contact.email,
  phone: {
    display: contact.phone.display,
    e164: `+1${contact.phone.raw}`,
  },
};

/**
 * Legal document versions. `effective` is shown on the page; set it to the publication date when a
 * revision goes live. `pending-approval` means the text was revised to match the site's actual
 * practices but has not yet been approved by the owner and an attorney (docs/compliance/LEGAL_REVIEW.md).
 */
export type LegalDocStatus = "approved" | "pending-approval";

export const legalDocuments = {
  privacy: {
    path: "/privacy/",
    effective: "2026-12-07",
    status: "pending-approval" as LegalDocStatus,
  },
  terms: { path: "/terms/", effective: "2026-12-07", status: "pending-approval" as LegalDocStatus },
  accessibility: {
    path: "/accessibility/",
    effective: "2026-12-07",
    status: "pending-approval" as LegalDocStatus,
  },
  thirdPartyNotices: { path: "/third-party-notices.txt", status: "approved" as LegalDocStatus },
};

/**
 * Every third-party origin the site's own code loads in a visitor's browser. tests/compliance.test.ts
 * fails the build-output check if dist/ references a script, stylesheet or frame origin not listed
 * here, so a new provider must be added here (and to the CSP in netlify.toml). The same test fails
 * if /privacy/ does not name every provider here and in `infrastructureProviders`.
 * `injectedBy: "edge"` marks services added outside this repo (e.g. by the Cloudflare proxy).
 */
export interface ThirdPartyProvider {
  name: string;
  origins: string[];
  purpose: string;
  loads: "on-view" | "after-interaction" | "every-page";
  setsCookies: "yes" | "no" | "unknown";
  injectedBy?: "edge";
}

export const thirdPartyProviders: ThirdPartyProvider[] = [
  {
    name: "Jobber",
    origins: ["https://d3ey4dbjkt2f6s.cloudfront.net", "https://clienthub.getjobber.com"],
    purpose:
      "Estimate / work-request form. The embedded form itself loads Google reCAPTCHA, Google Maps services, Google Fonts and Amplitude, and sets cookies on google.com and getjobber.com (observed 2026-12-07).",
    loads: "on-view",
    setsCookies: "yes",
  },
  {
    name: "OpenFreeMap",
    origins: ["https://tiles.openfreemap.org"],
    purpose: "Service-area map tiles",
    loads: "on-view",
    setsCookies: "no",
  },
  {
    name: "CARTO",
    origins: [
      "https://a.basemaps.cartocdn.com",
      "https://b.basemaps.cartocdn.com",
      "https://c.basemaps.cartocdn.com",
      "https://d.basemaps.cartocdn.com",
    ],
    purpose: "Fallback map tiles when WebGL is unavailable",
    loads: "on-view",
    setsCookies: "no",
  },
  {
    name: "Cloudflare Web Analytics",
    origins: ["https://static.cloudflareinsights.com"],
    purpose: "Cookieless page-view analytics, injected by the Cloudflare proxy",
    loads: "every-page",
    setsCookies: "no",
    injectedBy: "edge",
  },
];

export const allowedThirdPartyOrigins = new Set(
  thirdPartyProviders.filter((p) => !p.injectedBy).flatMap((p) => p.origins)
);

/** Services that receive every request (hosting, proxy); no browser-side origin of their own. */
export const infrastructureProviders = ["Netlify", "Cloudflare"];

export const formatLegalDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
