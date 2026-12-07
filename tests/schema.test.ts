import { describe, expect, it } from "vitest";
import { contact } from "@data/contact";
import { serviceCities } from "@data/serviceArea";
import { BUSINESS_ID, buildLocalBusinessSchema } from "@utils/schema";

describe("buildLocalBusinessSchema", () => {
  const schema = buildLocalBusinessSchema();

  it("takes NAP from contact.ts and uses a stable @id", () => {
    expect(schema["@id"]).toBe(BUSINESS_ID);
    expect(schema.telephone).toBe(`+1${contact.phone.raw}`);
    expect(schema.address.postalCode).toBe(contact.address.zip);
    expect(schema.email).toBe(contact.email);
  });

  it("lists only configured service-area cities", () => {
    const names = (schema.areaServed as { name: string }[]).map((a) => a.name);
    expect(names).not.toContain("Kissimmee");
    expect(names).not.toContain("Central Florida");
    for (const c of serviceCities.filter((c) => c.showOnMap !== false)) expect(names).toContain(c.name);
  });

  it("scopes a city page to that city without moving the business address", () => {
    const city = serviceCities.find((c) => c.slug === "bartow")!;
    const s = buildLocalBusinessSchema({ city });
    expect((s.areaServed as { name: string }[]).map((a) => a.name)).toEqual(["Bartow", "Polk County"]);
    expect(s.address.addressLocality).toBe(contact.address.city);
  });

  it("gives a region page one AdministrativeArea and no City", () => {
    const region = serviceCities.find((c) => c.region)!;
    const s = buildLocalBusinessSchema({ city: region });
    expect(s.areaServed).toEqual([{ "@type": "AdministrativeArea", name: region.name }]);
  });

  it("emits no self-serving review or rating markup", () => {
    expect(schema).not.toHaveProperty("aggregateRating");
    expect(schema).not.toHaveProperty("review");
  });

  it("describes a service-area business: no street address or map pin", () => {
    expect(schema.address).not.toHaveProperty("streetAddress");
    expect(schema).not.toHaveProperty("geo");
    expect(schema.address.addressRegion).toBe(contact.address.state);
  });

  it("takes opening hours from contact.ts", () => {
    const open = contact.hours.filter((h) => h.schema);
    expect(schema.openingHoursSpecification).toHaveLength(open.length);
    expect(schema.openingHoursSpecification[0]).toMatchObject(open[0].schema!);
  });

  it("makes no unverified price claims", () => {
    expect(schema).not.toHaveProperty("priceRange");
  });
});
