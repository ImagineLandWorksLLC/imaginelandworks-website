import type { Resource } from "@data/resources";

/**
 * Draft articles written from the outlines in docs/content-backlog.md.
 *
 * Every entry is `draft: true`: drafts are never built, listed or added to the sitemap.
 * Checked on 2026-12-24 and 2026-12-25 against the sources named in the comments beside each claim. Not
 * read directly: the current Polk County and Lakeland land development codes. Rules change, so re-check
 * the sources before publishing and about once a year after that.
 *
 * `[VERIFY: …]` marks a claim that must be checked against an authoritative source (or the
 * owner) and rewritten before publishing; tests/resources.test.ts fails if a published article
 * still contains one. To publish: verify, remove every marker, set a real publishDate, delete
 * `draft: true`, and move the entry into `resources` in resources.ts.
 */
export const resourceDrafts: Resource[] = [
  {
    slug: "forestry-mulching-vs-land-clearing",
    eyebrow: "Building Tips",
    category: "building-tips",
    draft: true,
    title: "Forestry Mulching vs. Traditional Land Clearing in Florida",
    shortDescription:
      "How forestry mulching and full land clearing differ, what each leaves behind, and how to tell which one your property needs.",
    seoTitle: "Forestry Mulching vs. Land Clearing",
    seoDescription:
      "Forestry mulching or full land clearing? Learn how each method works in Florida, what the ground looks like afterward, and which fits your property and plans.",
    publishDate: "2026-12-07",
    body: [
      {
        paragraphs: [
          "If you're looking at an overgrown lot, you'll probably hear two options: forestry mulching and traditional land clearing. Both get rid of unwanted vegetation, but they work differently and leave the ground in very different condition. The right choice depends on what you plan to do with the land next.",
        ],
      },
      {
        heading: "How Forestry Mulching Works",
        paragraphs: [
          "A forestry mulcher is a heavy machine with a rotating drum of teeth that grinds brush, saplings and small trees where they stand. The material is left on the ground as a layer of mulch, so there is nothing to pile, burn or haul away.",
          "Mulching grinds stumps down rather than pulling them out, and the root systems stay in the soil. Machines differ in how large a tree they can handle and how close to the ground they cut, so ask about both for your property.",
        ],
      },
      {
        heading: "How Traditional Land Clearing Works",
        paragraphs: [
          "Traditional clearing removes trees, stumps and roots, often with excavators and dozers, and the debris is hauled off or processed. The result is bare ground that can be graded, compacted and built on.",
          "Because the stumps and roots come out, traditional clearing is the usual first step before a foundation, driveway or anything else that needs stable, level ground.",
        ],
      },
      {
        heading: "Which One Fits Your Project?",
        paragraphs: [
          "Mulching tends to fit when you want to open up overgrown land, restore a pasture or trail, improve visibility, or reclaim a lot you're not building on yet.",
          "Full clearing tends to fit when you're building, installing a driveway or pad, or need to grade the ground.",
          "Many projects use both: mulching for the areas you're keeping natural, full clearing for the building footprint.",
        ],
      },
      {
        heading: "Soil, Erosion and Regrowth",
        paragraphs: [
          "After mulching, the ground-up material covers the soil. After full clearing, the ground is bare until something is planted or built, so ask how loose soil will be kept on your site when it rains.",
          // Source: Kreye, Varner & Kobziar, "Mechanical Mastication as a Fuels Treatment in Southeastern Forests"
          // (USDA Forest Service, research.fs.usda.gov/treesearch/50609): Osceola National Forest, north Florida.
          "Neither method is permanent. In one study of mulched pine woods in north Florida's Osceola National Forest, woody shrub cover returned within a year, although the shrubs were still shorter than before. Saw palmetto was slower to recover. Results vary from site to site, so plan for upkeep such as bush hogging or mowing.",
        ],
      },
      {
        heading: "Questions to Ask Before You Choose",
        paragraphs: [
          "What will the ground look like when you're done? Will stumps remain, and at what height? Is debris hauled away or left as mulch? Will the area be ready for grading, or will it need more work? A clear answer to each of these questions is the best way to compare quotes.",
          "Not sure which you need? Our project planner walks through a few questions and suggests the services that fit, or you can request a free estimate and we'll look at the property with you.",
        ],
      },
    ],
    relatedServiceSlugs: ["mulching", "land-clearing", "bush-hogging"],
  },
  {
    slug: "prepare-property-for-land-clearing",
    eyebrow: "Building Tips",
    category: "building-tips",
    draft: true,
    title: "How to Prepare Your Lakeland Property for Land Clearing",
    shortDescription:
      "A practical checklist for getting your property ready before a land clearing crew arrives, from boundaries and utilities to equipment access.",
    seoTitle: "Prepare Your Land for Clearing",
    seoDescription:
      "Getting ready for land clearing in Lakeland? Walk the property, mark what stays, locate utilities and plan equipment access with this simple checklist.",
    publishDate: "2026-12-07",
    body: [
      {
        paragraphs: [
          "A little preparation before clearing day saves time, avoids surprises and helps make sure the finished site matches what you pictured. Here's what to do before the equipment arrives.",
        ],
      },
      {
        heading: "Know Your Boundaries",
        paragraphs: [
          "Clearing past your property line can damage a neighbor's land and lead to disputes. If the corners of your lot aren't clearly marked, a licensed land surveyor can locate and stake them. A recent survey of your parcel is also useful to share with your contractor.",
        ],
      },
      {
        heading: "Locate Utilities, Wells and Septic",
        paragraphs: [
          // Source: s. 556.102 (definitions) and s. 556.105(1), Florida Statutes; sunshine811.com homeowner page.
          "Pulling stumps, grading and digging all disturb the ground, so buried utilities need to be marked first. In Florida, whoever does the digging must notify Sunshine 811 at least two full business days beforehand (longer for work under water). If you hire a contractor, ask them to confirm the request is in. If you're digging yourself, the request is yours to make, online or by calling 811.",
          "Don't count on that request to find everything. Lines you own, such as those for a well, septic system, irrigation or power to an outbuilding, may not be marked. Flag the ones you know about and tell the crew, or ask a private utility locator to find them.",
        ],
      },
      {
        heading: "Mark What Stays",
        paragraphs: [
          "Walk the property and flag the trees, fences, structures and plantings you want to keep. Brightly colored ribbon or paint works well. If a tree matters to you, make sure the crew knows before work starts, not after.",
          // Sources: City of Lakeland Land Development Code s. 4.5.10 as amended by Ordinance 6053 (Sept. 16, 2024) and
          // lakelandgov.net/trees; Polk County Land Development Code s. 227 (upland clearing allowed except where
          // habitat or tree preservation rules apply).
          "Some trees are protected by local rules. Lakeland has tree preservation rules and a tree removal permit, and unincorporated Polk County has its own habitat and tree preservation rules. Ask the city or county before removing trees.",
          // Source: myfwc.com/license/wildlife/gopher-tortoise-permits/
          "Look for gopher tortoise burrows too. The tortoises and their burrows are protected by state law. The Florida Fish and Wildlife Conservation Commission says you may not need a permit if all work, including clearing and parked equipment, stays at least 25 feet from burrows. If work would disturb a burrow, you need a relocation permit from the commission first.",
          // Source: Southwest Florida Water Management District permitting brochure (2024).
          "Wet areas need the same care. Work that disturbs wetlands can need a permit, so point out any low, soggy or marshy ground before clearing starts. Rules change, so confirm the current ones with each agency.",
        ],
      },
      {
        heading: "Plan Equipment Access",
        paragraphs: [
          "Heavy equipment needs a way in. Check the width of your gate and driveway, overhead clearance from branches and lines, and soft or wet areas that could bog a machine down. Let neighbors know if equipment will be moving along a shared drive.",
        ],
      },
      {
        heading: "On Clearing Day",
        paragraphs: [
          "Move vehicles, trailers and anything else you value out of the work area, and keep children and pets away from operating equipment. Agree in advance where debris will go, whether it's hauled away, chipped or mulched on site, so there are no surprises at the end of the job.",
          "Ready to get started? Request a free estimate and we'll walk the property with you.",
        ],
      },
    ],
    relatedServiceSlugs: ["land-clearing", "site-preparation", "mulching"],
  },
  {
    slug: "site-preparation-checklist-florida",
    eyebrow: "Building Tips",
    category: "building-tips",
    draft: true,
    title: "Site Preparation Checklist for Florida Homeowners",
    shortDescription:
      "A step-by-step checklist for getting raw land ready for a home build, from surveys and permits to clearing, grading, drainage and access.",
    seoTitle: "Florida Site Preparation Checklist",
    seoDescription:
      "Building on raw land in Florida? Use this site preparation checklist covering surveys, permits, clearing, grading, drainage, fill, access and utility planning.",
    publishDate: "2026-12-07",
    body: [
      {
        paragraphs: [
          "Site preparation is everything that happens between buying raw land and pouring a foundation. Doing it in the right order saves money and rework. Use this checklist to plan with your builder and site contractor.",
        ],
      },
      {
        heading: "1. Survey, Plans and Permits",
        paragraphs: [
          "Start with a boundary survey and your builder's site plan, which shows where the house, driveway and septic or utilities will go.",
          // Sources: Polk County Land Development Code s. 227; Lakeland Land Development Code s. 4.5.10; Southwest Florida
          // Water Management District permitting brochure (2024).
          "Then ask your city or county what the site work needs. In unincorporated Polk County, adding or removing soil may need review. Lakeland has tree preservation rules and a tree removal permit. A septic system, well or new driveway connection usually needs its own permit.",
          // Sources: the same SWFWMD brochure; floridadep.gov/water/stormwater/content/construction-activity; federal
          // wetland permits are issued by the U.S. Army Corps of Engineers (secondary sources, checked 2026-12-25).
          "State and federal rules can apply as well. Work in wetlands or a floodplain, or that changes how stormwater runs off, can need a state environmental resource permit, and wetland work may need a federal one. Disturbing an acre or more, or a smaller lot in a larger development, can also need a state construction stormwater permit. Rules change, so confirm the current ones with each agency.",
          "Agree in writing on who applies for each permit, you, your builder or your site contractor, and don't start clearing until you know which ones apply.",
        ],
      },
      {
        heading: "2. Clearing",
        paragraphs: [
          "Clear the building footprint, driveway and work areas. Decide which trees to keep and protect them before equipment arrives.",
        ],
      },
      {
        heading: "3. Grading and Drainage",
        paragraphs: [
          "Shape the ground so water flows away from the future house and off the site the way your plan intends. Drainage is much easier to get right before construction than to fix afterward.",
        ],
      },
      {
        heading: "4. Fill and Compaction",
        paragraphs: [
          "Many lots need fill to raise the building pad, and the pad needs to be compacted to the specification your builder or engineer sets. Get that specification in writing before work starts.",
        ],
      },
      {
        heading: "5. Access and Utilities",
        paragraphs: [
          "Plan a stable construction entrance and driveway base, and coordinate with your builder on where water, sewer or septic, and power will run so trenches and pads don't conflict.",
        ],
      },
      {
        heading: "Before You Hire",
        paragraphs: [
          "Ask each contractor which of these steps their quote includes and which it doesn't. Our project planner can help you list what your site needs, and we're happy to walk the property with you for a free estimate.",
        ],
      },
    ],
    relatedServiceSlugs: ["site-preparation", "land-clearing", "excavation"],
  },
  {
    slug: "questions-before-hiring-land-clearing-contractor",
    eyebrow: "Pricing & Planning",
    category: "pricing-planning",
    draft: true,
    title: "What to Ask Before Hiring a Land Clearing Contractor",
    shortDescription:
      "The questions that help you compare land clearing quotes fairly and hire with confidence: scope, insurance, schedule and what's in writing.",
    seoTitle: "Hiring a Land Clearing Contractor",
    seoDescription:
      "Hiring a land clearing contractor? Ask these questions about scope, debris, stumps, insurance, schedule and written terms before you compare quotes or sign.",
    publishDate: "2026-12-07",
    body: [
      {
        paragraphs: [
          "Two land clearing quotes can look far apart and still describe different jobs. These questions help you compare like with like and avoid surprises once work starts.",
        ],
      },
      {
        heading: "What Exactly Is Included?",
        paragraphs: [
          "Ask what the price covers. Are stumps removed, ground down or left? Is debris hauled away, chipped or mulched on site? Is any grading included, or is the ground left rough? What areas are being cleared, and which trees stay?",
        ],
      },
      {
        heading: "Insurance",
        paragraphs: [
          "Ask for a certificate of insurance showing general liability coverage, and consider calling the insurer to confirm the policy is active. Ask how workers on the job are covered as well.",
        ],
      },
      {
        heading: "Licenses and Permits",
        paragraphs: [
          "Licensing requirements depend on the type of work, so ask the contractor which licenses, if any, apply to your job, and check any license number you're given. The Florida Department of Business and Professional Regulation lets you look up state licenses by name or license number at myfloridalicense.com, and your city or county building department can tell you about local requirements. [VERIFY: the license lookup is confirmed. The owner and attorney still need to approve this paragraph and the question above about how workers are covered; neither may state or imply anything about Imagine Land Works' own licensing.]",
          "Also ask who is responsible for any permits the job needs.",
        ],
      },
      {
        heading: "Equipment, Experience and References",
        paragraphs: [
          "Ask what equipment will be used and whether it suits your lot's size and access. Ask for photos of similar jobs or references from recent customers.",
        ],
      },
      {
        heading: "Schedule and Weather",
        paragraphs: [
          "Ask when work can start, how long it should take, and what happens if rain or wet ground delays it.",
        ],
      },
      {
        heading: "Get It in Writing",
        paragraphs: [
          "A written scope of work, price and payment terms protects both sides. Ask how changes are handled if you decide to add or remove work partway through.",
          "Request a free estimate and we'll walk the property with you.",
        ],
      },
    ],
    relatedServiceSlugs: ["land-clearing", "mulching", "site-preparation"],
  },
];
