import type { FAQ } from "@data/faqs";
import { resourceDrafts } from "@data/resourceDrafts";

export interface ResourceSection {
  heading?: string;
  paragraphs: string[];
}

export type ResourceCategory = "pricing-planning" | "regulations-permitting" | "building-tips" | "maintenance";

export const resourceCategoryLabels: Record<ResourceCategory, string> = {
  "pricing-planning": "Pricing & Planning",
  "regulations-permitting": "Regulations & Permitting",
  "building-tips": "Building Tips",
  maintenance: "Property Maintenance",
};

export interface Resource {
  slug: string;
  eyebrow: string;
  category: ResourceCategory;
  /** Drafts are excluded from pages, the index, and the sitemap. New articles should start as drafts until fact-checked. */
  draft?: boolean;
  title: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  publishDate: string;
  updatedDate?: string;
  body: ResourceSection[];
  faqs?: FAQ[];
  relatedServiceSlugs?: string[];
}

export const resources: Resource[] = [
  {
    slug: "land-clearing-cost-florida",
    eyebrow: "Pricing & Planning",
    category: "pricing-planning",
    title: "How Much Does Land Clearing Cost in Florida?",
    shortDescription:
      "The main factors that drive land clearing pricing in Florida, and how to get an accurate estimate for your property.",
    seoTitle: "Land Clearing Cost in Florida",
    seoDescription:
      "Learn what drives land clearing costs in Florida, from acreage and vegetation density to debris removal, and how to get an accurate quote for your property.",
    publishDate: "2026-07-14",
    updatedDate: "2026-12-25",
    body: [
      {
        paragraphs: [
          "Land clearing cost is one of the first questions property owners ask before starting a project, and it's also one of the hardest to answer with a single number. Every property is different, and a handful of factors combine to determine the final price of your project.",
        ],
      },
      {
        heading: "What Drives the Cost of Land Clearing",
        paragraphs: [
          "Acreage is the biggest factor, but it isn't the only one. A one-acre lot covered in dense palmetto and mature hardwoods can cost more to clear than a five-acre pasture with scattered brush. The type and density of vegetation, the number and size of trees, stump removal needs, and how far equipment has to travel across the property all factor into the estimate.",
          "Access matters too. A lot with a wide, clear driveway is faster and cheaper to clear than a wooded parcel that requires cutting an access path just to get equipment to the work area. Debris handling is another variable: hauling material off-site typically costs more than chipping or mulching it in place.",
          "Finally, any environmental review triggered by wetlands, protected species habitat, or local ordinances can add time (and sometimes cost) to a project. This varies significantly by county and even by parcel, which is why a site visit is the only reliable way to scope a project accurately.",
        ],
      },
      {
        heading: "Typical Price Ranges",
        paragraphs: [
          "As a general starting point, land clearing in Central Florida often falls somewhere in the range of a few thousand dollars per acre, with heavily wooded or hard-to-access lots trending toward the higher end and open, lightly vegetated lots trending lower. Treat any online range, including the sample pricing shown on our land clearing page, as a starting point for budgeting, not a quote — the only way to know your actual cost is a walk of the property.",
        ],
      },
      {
        heading: "Getting an Accurate Quote",
        paragraphs: [
          "The fastest way to get a real number is a free, no-obligation site visit. We walk the property, assess vegetation, terrain, and access, and give you a written estimate before any work begins, so you can see what is and isn't included.",
        ],
      },
    ],
    faqs: [
      {
        question: "What's the average cost per acre to clear land in Florida?",
        answer:
          "It varies widely based on vegetation density, tree size, access, and debris handling. Lightly vegetated, easily accessible lots cost less per acre than densely wooded or hard-to-reach parcels. A free site visit is the most reliable way to get an accurate number for your property.",
      },
      {
        question: "Does stump grinding cost extra?",
        answer:
          "It can. The size, number, and depth of the stumps all affect the price. Stump grinding and root removal are included only when your written estimate lists them, so point out any stumps you want gone during the site visit.",
      },
      {
        question: "Is it cheaper to haul debris away or mulch it on-site?",
        answer:
          "Mulching or chipping vegetation in place is generally more cost-effective than hauling debris off-site, since it avoids trucking and disposal fees. It also leaves a layer of mulch covering the ground.",
      },
    ],
    relatedServiceSlugs: ["land-clearing", "site-preparation", "excavation"],
  },
  {
    slug: "land-clearing-permits-florida",
    eyebrow: "Regulations & Permitting",
    category: "regulations-permitting",
    title: "Do You Need Permits to Clear Land in Florida?",
    shortDescription:
      "Permit requirements for land clearing vary by county and property type in Florida. Here's what to check before you start.",
    seoTitle: "Land Clearing Permits in Florida",
    seoDescription:
      "Land clearing permit rules vary by Florida county and property use. Learn when a permit is typically required and how to confirm the rules for your property.",
    publishDate: "2026-07-14",
    updatedDate: "2026-12-29",
    // Statutes and the Lakeland and FWC pages below were read on 2026-12-29. Polk County's current land development
    // code was NOT read (its habitat and tree preservation rules come from an older copy of s. 227), and the wetland
    // sentence rests on the Southwest Florida Water Management District brochure (2024). Re-check about every six months.
    body: [
      {
        paragraphs: [
          "One of the most common questions property owners ask is whether they need a permit before clearing land. The answer depends on where the property is, what is on it and what you plan to do with it. Rules in unincorporated Polk County can differ from the rules just across a city line. This is general information, not legal advice.",
        ],
      },
      {
        heading: "City and County Rules",
        paragraphs: [
          // Sources: lakelandgov.net/trees; City of Lakeland Land Development Code s. 4.5.10; Polk County Land
          // Development Code s. 227.
          "Inside Lakeland city limits, the city has tree preservation rules in its Land Development Code and a tree removal permit application. Unincorporated Polk County has its own habitat and tree preservation rules. Other cities set their own, so start by confirming which government has authority over your parcel.",
          "Clearing that is part of a larger development may also be reviewed as part of the site plan or building approval. Ask before work starts.",
        ],
      },
      {
        heading: "Trees That Pose a Risk on Home Lots",
        paragraphs: [
          // Source: s. 163.045, Florida Statutes (2025).
          "State law limits local rules in one specific case. On residential property with a single-family detached home, a local government cannot require a permit, fee or replanting to remove a tree if the owner has documentation that the tree poses an unacceptable risk to people or property. The documentation must come from an arborist certified by the International Society of Arboriculture or a Florida landscape architect, based on an on-site assessment using the standard the law names. It does not cover clearing a vacant lot, and it does not apply to protected mangroves.",
        ],
      },
      {
        heading: "Gopher Tortoises, Wetlands, Utilities and Burning",
        paragraphs: [
          // Source: myfwc.com/license/wildlife/gopher-tortoise-permits/
          "Gopher tortoises and their burrows are protected by state law. Work within 25 feet of a burrow counts as a disturbance, and a relocation permit from the Florida Fish and Wildlife Conservation Commission is needed before disturbing burrows. If all clearing, grading and parked equipment stays at least 25 feet away, you may not need one.",
          // Source: Southwest Florida Water Management District permitting brochure (2024).
          "Work that disturbs wetlands can need a permit, so point out any low, soggy or marshy ground before clearing starts.",
          // Sources: ss. 556.105(1) and 590.125, Florida Statutes (2025).
          "Before any digging, including pulling stumps, the excavator must notify Sunshine 811 at least two full business days ahead, or longer for work under water. Burning cleared material needs an authorization from the Florida Forest Service or a local program it has approved, and local burn bans and rules can also apply.",
        ],
      },
      {
        heading: "Farm Land",
        paragraphs: [
          // Sources: ss. 163.3162(3) and 823.14(6), Florida Statutes (2025).
          "State law limits how local governments can regulate certain activities of a bona fide farm operation on land classified as agricultural, where state or federal programs already regulate those activities. That is narrower than a general permit exemption for clearing. Don't assume it covers your project, especially if you are clearing for a home or a business.",
        ],
      },
      {
        heading: "How to Find Out What Applies to Your Property",
        paragraphs: [
          "Because these rules differ by place and change over time, check with your city or county before work begins. When we do a site visit, we can point out common triggers we see, but the final answer comes from the agency with authority over your property.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do I need a permit to clear land in Florida?",
        answer:
          "It depends on your county or city and on the property. Tree preservation rules, wetlands and protected species can all mean review or a permit is needed. Confirm with your local government before work starts.",
      },
      {
        question: "Is agricultural land exempt from land clearing permits?",
        answer:
          "Not automatically. State law limits some local regulation of bona fide farm operations on land classified as agricultural, but that is not a blanket exemption for clearing. Confirm your property's status with your county.",
      },
      {
        question: "What happens if I clear land without a required permit?",
        answer:
          "Consequences depend on the rule and the government that enforces it. If there's any doubt about whether your project needs a permit, ask before work starts.",
      },
    ],
    relatedServiceSlugs: ["land-clearing", "site-preparation", "demolition"],
  },
  {
    slug: "land-prep-mistakes-home-build",
    eyebrow: "Building Tips",
    category: "building-tips",
    title: "5 Mistakes to Avoid When Prepping Land for a Home Build",
    shortDescription:
      "Common, costly mistakes property owners make when prepping raw land for a home build, and how to avoid them.",
    seoTitle: "5 Land Prep Mistakes Before You Build",
    seoDescription:
      "Avoid these 5 common mistakes when prepping raw land for a home build in Florida, from skipping utility locates to underestimating soil compaction.",
    publishDate: "2026-07-14",
    body: [
      {
        paragraphs: [
          "Prepping raw land for a home build involves more steps than most first-time property owners expect, and a few early mistakes can turn into expensive delays once construction starts. Here are five of the most common issues we see, and how to avoid them.",
        ],
      },
      {
        heading: "1. Skipping a Survey or Utility Locate",
        paragraphs: [
          "Before any equipment touches the ground, you need a clear picture of your property lines and what's buried beneath the surface. Skipping a boundary survey risks clearing or grading onto a neighboring parcel, and skipping a utility locate (Florida law requires calling 811 before excavation) risks striking a gas, water, sewer, or fiber line. Both are avoidable with a phone call before the project starts.",
        ],
      },
      {
        heading: "2. Ignoring Drainage and Water Flow",
        paragraphs: [
          "Florida's flat terrain and heavy seasonal rainfall make drainage planning essential, not optional. Clearing and grading a site without accounting for where water will flow afterward can lead to standing water, erosion, or water pooling against your future foundation. Rough drainage and swale planning should happen during site preparation, not after the fact.",
        ],
      },
      {
        heading: "3. Underestimating Soil Compaction Needs",
        paragraphs: [
          "A cleared, level lot isn't automatically ready for a foundation. Soil needs to be compacted to the load-bearing specification your builder requires, and skipping or rushing this step can cause settling issues down the road. Compaction requirements vary by soil type and structure, so this is worth confirming with your site prep contractor and builder together.",
        ],
      },
      {
        heading: "4. Not Planning for Debris Removal",
        paragraphs: [
          "Trees, stumps, brush, and old structures all have to go somewhere. Property owners sometimes underestimate how much debris a clearing project generates, or assume it will be handled automatically. Confirm upfront whether debris will be hauled away, chipped on-site, or a combination of both, so there's no confusion (or extra cost) once the project is underway.",
        ],
      },
      {
        heading: "5. Trying to DIY Heavy Equipment Work",
        paragraphs: [
          "Renting an excavator or bush hog for a weekend project can feel like a cost-saving move, but heavy equipment work on raw land carries real risk, to underground utilities, neighboring property, and personal safety, especially without experience reading terrain, vegetation density, or soil conditions. For anything beyond very small, simple jobs, working with an experienced operator typically saves money in the long run by avoiding costly mistakes and rework.",
        ],
      },
      {
        paragraphs: [
          "If you're planning a home build and want a straight assessment of what your land actually needs, we offer free, no-obligation site visits across Lakeland and Polk County.",
        ],
      },
    ],
    relatedServiceSlugs: ["site-preparation", "land-clearing", "excavation"],
  },
  {
    slug: "excavation-pricing-factors-polk-county",
    eyebrow: "Pricing & Planning",
    category: "pricing-planning",
    title: "What Affects Excavation Pricing in Polk County?",
    shortDescription:
      "The main things that drive the cost of an excavation job, and why an on-site look gives you a more reliable number than any online figure.",
    seoTitle: "Excavation Pricing in Polk County",
    seoDescription:
      "Depth, soil, access, hauling and utilities all shape what excavation costs. Learn what drives pricing in Polk County and why a site visit beats an online guess.",
    publishDate: "2026-12-25",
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
          "Sandy soil digs differently from clay or rocky ground, and a high water table can slow work or require extra steps to manage water in the excavation. Conditions can change from one lot to the next, so tell your contractor about low spots, standing water or any soil test you already have.",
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
          "Underground utilities have to be located before digging. Some projects also need a survey, engineered plans or permits, which add cost and time.",
          // Sources: Polk County Land Development Code s. 227 (Filling and Excavating Land; read in a March 2011 copy, so
          // no thresholds or exemptions are quoted: check the current text before adding any); Southwest Florida Water
          // Management District permitting brochure (2024).
          "Polk County regulates filling and excavating in its unincorporated areas, so adding or removing soil may need county review, depending on the job. Separately, work that disturbs wetlands, encroaches on a floodplain or changes how stormwater runs off can need a state environmental resource permit, and wetland work may need a federal one too. Rules change, so ask the county or your city which ones apply before you set a budget.",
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
    title: "How Often Should You Bush Hog Land in Central Florida?",
    shortDescription:
      "How to decide how often to bush hog pastures, vacant lots and fence lines, and the signs it's time to schedule the next cut.",
    seoTitle: "How Often to Bush Hog Florida Land",
    seoDescription:
      "Pasture, vacant lot or fence line? Learn how often to bush hog land in Central Florida, the signs it is time to cut, and what happens if you wait too long.",
    publishDate: "2026-12-25",
    body: [
      {
        paragraphs: [
          "Bush hogging, also called rotary cutting, keeps open land from turning back into brush. How often you need it depends on how the land is used, how fast things are growing and how tidy you want it to look.",
        ],
      },
      {
        heading: "Growth Through the Year",
        paragraphs: [
          // Source: UF/IFAS Extension AG342 (ask.ifas.ufl.edu/publication/AG342).
          "Most of the growth comes in the warm months. University of Florida researchers report that bahiagrass, a common Florida pasture grass, puts on about 85% of its yearly growth from April through September. Expect to cut more often in that stretch and less in winter.",
          "There is no single right number of cuts. Watch how fast your land grows back after the first one, and set the schedule from that.",
        ],
      },
      {
        heading: "Pasture, Vacant Lot or Fence Line",
        paragraphs: [
          // Source: UF/IFAS Extension WG006 (ask.ifas.ufl.edu/publication/WG006), "Mechanical Control".
          "Pastures are often cut to control weeds. Timing matters: University of Florida guidance says mowing works best before weeds go to seed, because cutting afterward can spread the seed. It also notes that mowing alone won't control large weeds with extensive roots.",
          // Source: Lakeland Code of Ordinances s. 86-2, on lakelandgov.net Code Enforcement FAQs. Local news
          // reported Polk County revising its property maintenance ordinance in August 2026 (not confirmed at the
          // county), so no county height is given.
          "Vacant lots may also need cutting to meet local rules. In Lakeland, grass and weeds over 12 inches are presumed to be a public nuisance. Polk County and other cities set their own limits, so check the current rule for your address.",
          "Fence lines and edges are easy to miss with a mower, so brush often gets started there first.",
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
  // Unpublished drafts (draft: true) awaiting fact-checking; see resourceDrafts.ts.
  ...resourceDrafts,
];
