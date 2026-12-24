import type { Resource } from "@data/resources";

/**
 * Draft articles written from the outlines in docs/content-backlog.md.
 *
 * Every entry is `draft: true`: drafts are never built, listed or added to the sitemap.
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
          "Mulching usually leaves stumps ground down near ground level rather than pulled out, and the root systems stay in the soil. [VERIFY: confirm with the owner the largest tree diameter and stump height their mulching equipment typically handles.]",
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
          "The mulch layer covers the soil after mulching, and bare cleared ground is more exposed until something is planted or built. [VERIFY: any statement about erosion control, soil moisture or regrowth rates must be supported by a cited source, such as UF/IFAS Extension, before publishing. Do not make environmental claims without one.]",
          "Vegetation will grow back after either method if the ground is left alone, so plan for ongoing maintenance such as bush hogging or mowing.",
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
          "Underground utilities have to be located before any digging or stump removal. In Florida, that starts with a locate request through Sunshine 811. [VERIFY: confirm current Sunshine 811 notice requirements and who is responsible for placing the request for this kind of work, from sunshine811.com or Chapter 556, Florida Statutes.]",
          "Private lines aren't covered by the 811 locate, so mark your well, septic tank and drain field, irrigation lines and any buried power to outbuildings yourself.",
        ],
      },
      {
        heading: "Mark What Stays",
        paragraphs: [
          "Walk the property and flag the trees, fences, structures and plantings you want to keep. Brightly colored ribbon or paint works well. If a tree matters to you, make sure the crew knows before work starts, not after.",
          "Some trees may be protected by local rules. [VERIFY: check Lakeland and Polk County tree protection and removal permit requirements before publishing any statement about them.]",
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
    slug: "excavation-pricing-factors-polk-county",
    eyebrow: "Pricing & Planning",
    category: "pricing-planning",
    draft: true,
    title: "What Affects Excavation Pricing in Polk County?",
    shortDescription:
      "The main things that drive the cost of an excavation job, and why an on-site look gives you a more reliable number than any online figure.",
    seoTitle: "Excavation Pricing in Polk County",
    seoDescription:
      "Depth, soil, access, hauling and utilities all shape what excavation costs. Learn what drives pricing in Polk County and why a site visit beats an online guess.",
    publishDate: "2026-12-07",
    body: [
      {
        paragraphs: [
          "No two excavation jobs are priced the same way, because no two sites are the same. Instead of a single number, it helps to understand what drives the cost so you can plan, compare quotes fairly and avoid surprises.",
        ],
      },
      {
        heading: "Scope: How Much Material Moves",
        paragraphs: [
          "The volume of soil being dug, moved or shaped is the starting point. Depth and footprint both matter: a shallow pad over a large area and a deep pond over a small one can take very different time and equipment.",
        ],
      },
      {
        heading: "Soil and Water",
        paragraphs: [
          "Sandy soil digs differently from clay or rocky ground, and a high water table can slow work or require extra steps to manage water in the excavation. [VERIFY: have the owner confirm the soil and water conditions they typically see in Polk County before describing them.]",
        ],
      },
      {
        heading: "Access and Hauling",
        paragraphs: [
          "Tight access means smaller equipment or more trips, which adds time. What happens to the dirt matters too: spreading it on site generally costs less than loading and hauling it away, and bringing in fill adds material and delivery costs.",
        ],
      },
      {
        heading: "Utilities, Surveys and Plans",
        paragraphs: [
          "Underground utilities have to be located before digging. Some projects also need a survey, engineered plans or permits. [VERIFY: confirm which kinds of excavation work need permits in Lakeland and unincorporated Polk County before making any statement about them.]",
        ],
      },
      {
        heading: "Why a Site Visit Beats an Online Number",
        paragraphs: [
          "Every one of these factors is easier to judge in person than from a description. That's why we price excavation after looking at the site rather than from an online calculator. Our project planner can help you organize the details first, and a free estimate gets you a real number.",
        ],
      },
    ],
    relatedServiceSlugs: ["excavation", "site-preparation", "pond-cleaning"],
  },
  {
    slug: "how-often-bush-hog-central-florida",
    eyebrow: "Property Maintenance",
    category: "maintenance",
    draft: true,
    title: "How Often Should You Bush Hog Land in Central Florida?",
    shortDescription:
      "How to decide how often to bush hog pastures, vacant lots and fence lines, and the signs it's time to schedule the next cut.",
    seoTitle: "How Often to Bush Hog Florida Land",
    seoDescription:
      "Pasture, vacant lot or fence line? Learn how often to bush hog land in Central Florida, the signs it is time to cut, and what happens if you wait too long.",
    publishDate: "2026-12-07",
    body: [
      {
        paragraphs: [
          "Bush hogging, also called rotary cutting, keeps open land from turning back into brush. How often you need it depends on how the land is used, how fast things are growing and how tidy you want it to look.",
        ],
      },
      {
        heading: "Growth Through the Year",
        paragraphs: [
          "Central Florida's growing season is long, and growth speeds up in the warm, wet months. [VERIFY: cite UF/IFAS Extension or another local source for seasonal growth timing before stating months or cutting intervals.]",
        ],
      },
      {
        heading: "Pasture, Vacant Lot or Fence Line",
        paragraphs: [
          "Pastures are often cut to control weeds and keep grazing areas usable. Vacant lots may need cutting to stay presentable and to meet local property maintenance rules. [VERIFY: check Lakeland and Polk County overgrowth and lot maintenance rules before describing them.] Fence lines and edges grow up fastest because mowers often miss them.",
        ],
      },
      {
        heading: "Signs It's Time",
        paragraphs: [
          "Tall grass hiding the ground, woody saplings starting to appear, brush creeping in from the edges, or a lot that's harder to walk than it used to be are all signs it's time for another cut.",
        ],
      },
      {
        heading: "The Cost of Waiting",
        paragraphs: [
          "Once saplings turn into small trees, a bush hog may no longer be enough, and the job can turn into forestry mulching or land clearing, which takes more time and heavier equipment. Regular cuts are usually the simpler way to keep land open.",
          "Want a schedule that fits your property? Request a free estimate and we'll talk through how often your land needs attention.",
        ],
      },
    ],
    relatedServiceSlugs: ["bush-hogging", "mulching", "lawn-care"],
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
          "Start with a boundary survey and your builder's site plan, which shows where the house, driveway and septic or utilities will go. [VERIFY: confirm which permits are needed for clearing, fill and site work in Lakeland and Polk County, and who usually pulls them, before publishing.]",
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
          "Licensing requirements depend on the type of work, so ask the contractor which licenses, if any, apply to your job, and check any license number you're given. [VERIFY: name the correct state and local license lookups (for example the Florida DBPR license search) and confirm which types of land work they apply to before publishing. This paragraph must not state or imply anything about Imagine Land Works' own licensing; have the owner and attorney review it.]",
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
          "We're glad to answer every one of these questions. Request a free estimate and we'll walk the property with you.",
        ],
      },
    ],
    relatedServiceSlugs: ["land-clearing", "mulching", "site-preparation"],
  },
];
