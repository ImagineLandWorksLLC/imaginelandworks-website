import type { FAQ } from "@data/faqs";
export type { FAQ };

export interface ServicePhoto {
  src: string;
  alt: string;
}

export interface BeforeAfterPair {
  before: ServicePhoto;
  after: ServicePhoto;
}

export interface ServiceVideo {
  /** Path relative to src/assets/videos/ (a silent, web-ready .mp4). */
  src: string;
  /** Still frame, relative to src/assets/images/services/. */
  poster: string;
  title: string;
  /** ISO date the video first went live, and its length in ISO 8601 ("PT13S"): video search needs both. */
  uploadDate: string;
  duration: string;
  /** What happens in the video. Shown under it, and the text alternative for the silent clip. */
  description: string;
}

export interface ServiceSectionData {
  anchor: string;
  eyebrow: string;
  title: string;
  description: string;
  capabilities: string[];
  cta: string;
  /** Filename only (e.g. "land-clearing.jpg") from src/assets/images/services/. Set once client provides photos. */
  image?: string;
  imagePlaceholder: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  processSteps: { title: string; description: string }[];
  relatedServices: string[];
  faqs: FAQ[];
  /** General service photos shown in the PhotoGallery section. Add as photos become available. */
  galleryPhotos?: ServicePhoto[];
  /** Photo shown when the page is shared, cropped wide. Defaults to the first gallery photo. */
  sharePhoto?: ServicePhoto;
  /** Short job videos, shown on the service page and in the gallery. */
  videos?: ServiceVideo[];
  /** Pairs for the BeforeAfterGrid slider. Both photos must show the same place. */
  beforeAfterPhotos?: BeforeAfterPair[];
}

export const serviceSections: ServiceSectionData[] = [
  {
    anchor: "lawn-care",
    eyebrow: "Healthy Lawns, Happy Properties",
    title: "Lawn Care",
    description:
      "From weekly mowing to full sod installation, Imagine Land Works keeps your lawn looking its best year-round. Our team handles every aspect of lawn maintenance so you don't have to.",
    shortDescription:
      "Professional mowing, watering, and sodding for residential and commercial lawns.",
    capabilities: [
      "Mowing and edge trimming to consistent height",
      "Irrigation and watering system setup",
      "Sod installation and grading",
      "Lawn debris cleanup and haul-away",
      "Seasonal lawn care planning",
    ],
    cta: "Get a Lawn Care Quote",
    image: "lawn-care-cover.png",
    imagePlaceholder: "Insert lawn care service image here",
    seoTitle: "Lawn Care in Lakeland, FL",
    seoDescription:
      "Professional lawn mowing, watering setup, and sod installation in Lakeland, FL and surrounding areas. Call Imagine Land Works for a free estimate.",
    processSteps: [
      {
        title: "Property Assessment",
        description:
          "We walk the property to evaluate lawn size, condition, soil, and your specific maintenance goals.",
      },
      {
        title: "Lawn Service",
        description:
          "Our team executes mowing, watering setup, or sod work with professional-grade equipment.",
      },
      {
        title: "Final Inspection",
        description:
          "We inspect finished work with you and provide guidance on keeping your lawn healthy between visits.",
      },
    ],
    relatedServices: ["mulching", "land-clearing", "site-preparation"],
    galleryPhotos: [
      { src: "lawn-care/gallery/job-1.jpg", alt: "Freshly mowed backyard with clean mowing stripes in Lakeland, FL" },
      { src: "lawn-care/gallery/job-2.jpg", alt: "Stand-on mower cutting striped lawn along a tree-lined property" },
      { src: "lawn-care/gallery/job-3.jpg", alt: "Large fenced backyard freshly mowed with a trimmed hedge line" },
      { src: "lawn-care/gallery/job-4.jpg", alt: "Freshly laid sod in a backyard with shade sail posts installed" },
      { src: "lawn-care/gallery/job-5.jpg", alt: "Compact loader delivering a pallet of sod rolls for installation" },
    ],
    faqs: [
      {
        question: "How often should my lawn be mowed?",
        answer:
          "Most Florida lawns benefit from mowing every 1–2 weeks during the growing season (spring through fall) and every 3–4 weeks in winter. We'll recommend a schedule based on your grass type and conditions.",
      },
      {
        question: "Do you install sod for new or existing lawns?",
        answer:
          "Both. We handle full sod installations for bare ground after clearing or grading, as well as patch installs to fill in dead or damaged areas of an existing lawn.",
      },
      {
        question: "What areas do you serve for lawn care?",
        answer:
          "We serve Lakeland and the surrounding Central Florida area. Contact us to confirm availability in your specific location.",
      },
    ],
  },
  {
    anchor: "land-clearing",
    eyebrow: "Site Readiness Starts Here",
    title: "Land Clearing",
    description:
      "Whether you're preparing raw acreage for construction, farming, or development, Imagine Land Works can clear trees, brush, and vegetation to get it ready for the next phase. Stump work, grading, and debris hauling are available too. Your written estimate lists exactly what your job includes.",
    capabilities: [
      "Brush and shrub removal from any terrain",
      "Tree removal including large-diameter hardwoods",
      "Stump grinding and root mass extraction",
      "Chipping on site, or hauling debris away",
      "Site walks before and after the work",
      "Heavy equipment operators with local Lakeland experience",
    ],
    cta: "Get a Free Estimate",
    imagePlaceholder: "Insert land clearing service image here",
    shortDescription:
      "Land clearing for trees and brush, with stump grinding, grading, and hauling available to suit your project.",
    seoTitle: "Land Clearing in Lakeland, FL",
    seoDescription:
      "Land clearing in Lakeland, FL. Imagine Land Works clears trees and brush, with stump grinding and hauling available. Insured. Free estimates.",
    processSteps: [
      {
        title: "Site Walk & Quote",
        description:
          "We assess your property in person, identify what needs to go, and give you a written estimate that lists what is included.",
      },
      {
        title: "Clearing",
        description:
          "Our crew and equipment move in and clear the trees and brush in your agreed scope, taking care around the surrounding property.",
      },
      {
        title: "Debris & Final Walk",
        description:
          "We chip or haul debris as agreed in your estimate, then walk the property with you before we leave.",
      },
    ],
    relatedServices: ["site-preparation", "excavation", "demolition"],
    faqs: [
      {
        question: "How much does land clearing cost in Lakeland, FL?",
        answer:
          "Cost varies by acreage, terrain, and vegetation density. We provide free on-site estimates for land clearing projects in Polk County, so you can see the scope and price in writing before any work begins.",
      },
      {
        question: "Do I need a permit to clear land in Florida?",
        answer:
          "It depends on the property. Rules differ between Polk County and its cities, and work near wetlands, protected species, or protected trees may need review first. Check with your county or city before clearing. We can point out common triggers during a site visit.",
      },
      {
        question: "How long does land clearing take?",
        answer:
          "A standard residential lot is typically cleared in one to three days. Larger multi-acre parcels may take a week or more depending on vegetation density and the volume of debris.",
      },
      {
        question: "What happens to the debris after clearing?",
        answer:
          "We can chip material on site, haul it away, or do both, depending on your preference and the volume. Hauling and disposal affect the price and are included when your written estimate lists them.",
      },
      {
        question: "Can you clear land that has large trees or stumps?",
        answer:
          "Yes. We can remove large hardwoods, grind stumps, and extract root masses. The amount of stump work varies a lot between properties, so it is included only when your written estimate lists it.",
      },
    ],
  },
  {
    anchor: "site-preparation",
    eyebrow: "Build-Ready Ground",
    title: "Site Preparation",
    description:
      "A solid project starts with properly prepared ground. Imagine Land Works can grade, level, and compact your site and shape rough drainage, so the contractors who follow have a prepared surface to work from. We work from your plans and list the scope in your written estimate.",
    capabilities: [
      "Precision grading for even, stable surfaces",
      "Land leveling for residential and commercial lots",
      "Soil compaction to the specs in your plans",
      "House pad and building pad construction",
      "Rough drainage layout and swale preparation",
      "Final site inspection before handoff to your builder",
    ],
    cta: "Request Site Prep Quote",
    image: "site-preparation/gallery/job-1.jpg",
    imagePlaceholder: "Insert site preparation service image here",
    shortDescription:
      "Grading, leveling, compaction, and rough drainage to prepare your lot for construction.",
    seoTitle: "Site Preparation in Lakeland, FL",
    seoDescription:
      "Expert site preparation in Lakeland, FL. Grading, leveling, compaction & drainage for residential and commercial projects. Locally owned. Free estimates.",
    processSteps: [
      {
        title: "Survey & Plan",
        description:
          "We review your site plan, identify drainage needs, and determine the grading approach before any equipment arrives.",
      },
      {
        title: "Grade & Compact",
        description:
          "Our crew levels and grades the site to spec, compacting soil to the requirements in your plans.",
      },
      {
        title: "Walk & Handoff",
        description:
          "We walk the finished site with you, check drainage and pad elevations against your plans, and hand it off to your next contractor.",
      },
    ],
    relatedServices: ["land-clearing", "excavation", "demolition"],
    galleryPhotos: [
      { src: "site-preparation/gallery/job-1.jpg", alt: "Imagine Land Works skid steer beside a cleared, leveled lot bordered by trees" },
      { src: "site-preparation/gallery/job-2.jpg", alt: "Skid steer carrying a full bucket of soil across a cleared lot" },
      { src: "site-preparation/gallery/job-3.jpg", alt: "Skid steer on a freshly graded lot with piles of fill dirt and a crew member in an orange shirt" },
      { src: "site-preparation/gallery/job-4.jpg", alt: "Skid steer smoothing the dirt floor of an outdoor arena in front of metal bleachers" },
      { src: "site-preparation/gallery/job-5.jpg", alt: "Link-Belt excavator and skid steer on an open gravel and dirt yard" },
      { src: "site-preparation/gallery/job-6.jpg", alt: "Freshly graded strip of soil beside a paved drive with an excavator parked nearby" },
    ],
    faqs: [
      {
        question: "What can site preparation include?",
        answer:
          "It can include grading, leveling, soil compaction, house pad construction, rough drainage layout, and swale preparation. Every site is different, so your written estimate lists what your job includes.",
      },
      {
        question: "How do I know if my lot is ready for a foundation?",
        answer:
          "Your builder or engineer sets the compaction and elevation requirements and confirms when they are met. We work to those requirements and walk the site with you before handoff.",
      },
      {
        question: "Do you handle drainage planning as part of site prep?",
        answer:
          "Yes. We lay out rough drainage and swales during the grading process to help water flow away from the build area. Drainage requirements for your project come from your plans and your county or city.",
      },
      {
        question: "What's the difference between grading and leveling?",
        answer:
          "Grading shapes the land to create proper slope and drainage. Leveling makes a specific pad or area flat for building. Many site prep projects need both, and we can do both.",
      },
    ],
  },
  {
    anchor: "demolition",
    eyebrow: "Clear the Way",
    title: "Concrete & Debris Removal",
    description:
      "Old concrete and leftover debris don't have to stand in the way of your next project. Imagine Land Works breaks out and removes concrete slabs, driveways, patios, sidewalks and footings, then hauls every bit of it away. We work carefully to protect the surrounding property throughout the job.",
    capabilities: [
      "Concrete slab and footing removal",
      "Driveway, patio and sidewalk removal",
      "Breaking out concrete with hydraulic breaker attachments",
      "Complete debris hauling and site cleanout",
      "Locating marked utilities before breaking ground",
      "Leaving a clean, cleared area ready for grading or new work",
    ],
    cta: "Schedule a Concrete Removal Estimate",
    image: "demolition/gallery/job-2.jpg",
    imagePlaceholder: "Insert concrete removal image here",
    shortDescription:
      "Breaking out and removing concrete slabs, driveways, patios and footings, with complete debris hauling included.",
    seoTitle: "Concrete Removal in Lakeland, FL",
    seoDescription:
      "Concrete slab, driveway and patio removal in Lakeland, FL. We break out old concrete, haul away the debris and leave a clean site. Insured. Free estimates.",
    processSteps: [
      {
        title: "Site Check",
        description:
          "We walk the site, confirm what is being removed and make sure underground utilities are located and marked before any breaking starts.",
      },
      {
        title: "Break Out",
        description:
          "We break up the slab, driveway, patio or footing with hydraulic attachments, protecting the surrounding property as we work.",
      },
      {
        title: "Full Site Cleanout",
        description:
          "Every piece of concrete and debris is hauled away, leaving you with a clean, cleared area ready for what comes next.",
      },
    ],
    relatedServices: ["land-clearing", "site-preparation", "excavation"],
    galleryPhotos: [
      { src: "demolition/gallery/job-2.jpg", alt: "CAT skid steer with hydraulic breaker attachment breaking up a concrete slab" },
      { src: "demolition/gallery/job-6.jpg", alt: "Excavator loading broken concrete block and debris onto a dump trailer" },
      { src: "demolition/gallery/job-7.jpg", alt: "Excavator bucket clearing a pile of broken cinder block" },
    ],
    faqs: [
      {
        question: "What kinds of concrete do you remove?",
        answer:
          "Slabs, driveways, patios, sidewalks and footings. Tell us what you have and we'll confirm whether it's a job we can take on.",
      },
      {
        question: "Do you check for utilities before breaking concrete?",
        answer:
          "Yes. Underground utilities are located and marked before any breaking or digging starts. This step is non-negotiable on every job.",
      },
      {
        question: "Is hauling included in the price?",
        answer:
          "Yes. Our concrete removal estimates include hauling the broken concrete away, so there are no leftover piles.",
      },
      {
        question: "Can you tear down a house, mobile home or other building?",
        answer:
          "No. This service covers concrete and debris removal only. It does not include tearing down buildings or other structures.",
      },
    ],
  },
  {
    anchor: "bush-hogging",
    eyebrow: "Tame Your Overgrowth",
    title: "Bush Hogging",
    description:
      "Overgrown fields, fence lines, and right-of-ways are no match for our heavy-duty bush hogging equipment. Imagine Land Works handles acreage of any size, cutting down tall grass, dense brush, and stubborn overgrowth fast so your land looks managed and stays that way. Ideal for property owners, farmers, and developers who need consistent maintenance on large parcels.",
    capabilities: [
      "Tall grass and thick brush cutting on any terrain",
      "Overgrowth removal along fence lines and property borders",
      "Pasture reclaiming for agricultural or recreational use",
      "Right-of-way and easement maintenance",
      "Recurring acreage maintenance programs available",
      "Fast turnaround on large lot and multi-acre projects",
    ],
    cta: "Get a Bush Hogging Quote",
    imagePlaceholder: "Insert bush hogging service image here",
    shortDescription:
      "Heavy-duty mowing for overgrown fields, fence lines, and right-of-ways, with fast results on any size acreage.",
    seoTitle: "Bush Hogging in Lakeland, FL",
    seoDescription:
      "Professional bush hogging in Lakeland, FL. Heavy-duty brush cutting for fields, fence lines, and pastures across Polk County. Free estimates.",
    processSteps: [
      {
        title: "Acreage Assessment",
        description:
          "We walk or drive your property to assess terrain, density of growth, and any obstacles before scheduling equipment.",
      },
      {
        title: "Heavy-Duty Mowing",
        description:
          "Our track-driven or tractor-mounted bush hog cuts through tall grass, dense brush, and overgrowth in a single efficient pass.",
      },
      {
        title: "Cleanup & Inspection",
        description:
          "We make a final pass on problem spots and leave your land looking managed, accessible, and maintained.",
      },
    ],
    relatedServices: ["land-clearing", "mulching", "tree-work"],
    faqs: [
      {
        question: "How often should I bush hog my property in Florida?",
        answer:
          "In Florida's climate, most properties benefit from bush hogging two to four times per year. Vacant lots and pastures may need more frequent service depending on rainfall and growth rate.",
      },
      {
        question: "What size property can you handle?",
        answer:
          "We handle properties of all sizes — from small lots under an acre to large multi-acre parcels and commercial right-of-ways. Our track-driven equipment handles rough terrain efficiently regardless of acreage.",
      },
      {
        question: "Can you bush hog close to fences, trees, and structures?",
        answer:
          "Yes. Our operators are experienced at working around fence lines, tree bases, and property boundaries without damaging adjacent structures or desirable vegetation.",
      },
      {
        question: "What's the difference between bush hogging and land clearing?",
        answer:
          "Bush hogging cuts down overgrown grass, brush, and light vegetation with a rotary mower attachment. Land clearing is a more intensive process that removes trees, stumps, and root systems. Bush hogging is ideal for maintenance and light reclaiming; land clearing is for full site preparation.",
      },
    ],
  },
  {
    anchor: "excavation",
    eyebrow: "Dig Deep, Build Right",
    title: "Excavation",
    description:
      "Precise excavation is the foundation of every successful construction project. Imagine Land Works operates professional-grade excavation equipment to dig exactly where you need it, whether that's structural foundations, trenches for your utility contractor, retention ponds, or drainage channels. We work efficiently and accurately to keep your project on schedule.",
    capabilities: [
      "Trenches dug to spec, ready for your utility contractor's water, sewer, electrical, or fiber lines",
      "Deep digging for residential and commercial foundations",
      "Retention pond and drainage ditch excavation",
      "Underground access excavation for utility contractor installation",
      "Grading cuts and slope work for drainage compliance",
      "Tight-access excavation with compact equipment available",
    ],
    cta: "Start Your Excavation Project",
    imagePlaceholder: "Insert excavation service image here",
    shortDescription:
      "Precision digging for foundations, trenches, ponds, and drainage, with professional equipment.",
    seoTitle: "Excavation Contractor in Lakeland, FL",
    seoDescription:
      "Professional excavation services in Lakeland, FL. Foundation digging, trench digging, pond excavation, and drainage work. Insured. Free estimates.",
    processSteps: [
      {
        title: "Dig Plan Review",
        description:
          "We review your site plans, utility maps, and depth requirements before a single bucket hits the ground.",
      },
      {
        title: "Precision Excavation",
        description:
          "Our operators dig to the exact dimensions and depths your project requires, whether that's a foundation, trench, pond, or drainage channel.",
      },
      {
        title: "Grade & Backfill",
        description:
          "We backfill and grade the surrounding area as agreed in your estimate, then walk the finished work with you.",
      },
    ],
    relatedServices: ["site-preparation", "land-clearing", "pond-cleaning"],
    faqs: [
      {
        question: "What types of excavation projects do you handle?",
        answer:
          "We handle foundation digging, trench excavation for utility contractors (water, sewer, electric, fiber), retention pond excavation, drainage channel work, and grading cuts for residential and commercial projects of all sizes. For utility lines, we dig the trench and your utility contractor installs the lines.",
      },
      {
        question: "Do you call 811 before digging?",
        answer:
          "Always. Calling 811 to have underground utilities located before any excavation is required by Florida law, and it is standard practice on every project we take on — no exceptions.",
      },
      {
        question: "Can you excavate in tight or hard-to-access areas?",
        answer:
          "Yes. We have compact excavation equipment available for confined lots, narrow access paths, and areas where full-size machinery cannot safely maneuver.",
      },
      {
        question: "How deep can you excavate?",
        answer:
          "Our equipment handles depths required for standard residential and commercial applications including foundations, deep trenches, and drainage channels. Exact depth requirements are confirmed during your site review.",
      },
    ],
  },
  {
    anchor: "mulching",
    eyebrow: "Nature-Friendly Land Management",
    title: "Forestry Mulching",
    description:
      "Forestry mulching is one of the most efficient ways to clear land. Rather than hauling material away, our mulching equipment grinds vegetation in place, turning trees, brush, and underbrush into a layer of mulch that covers the soil. There are no burn piles and no debris to haul away.",
    capabilities: [
      "Forestry mulching with track-driven mulcher equipment",
      "Underbrush and invasive species removal",
      "Firebreak creation along property perimeters",
      "Selective clearing that preserves desirable trees",
      "Mulch layer left in place to cover the soil",
      "No burn piles and no hauling of cleared material",
    ],
    cta: "Request a Mulching Estimate",
    image: "mulching/gallery/job-1.jpg",
    imagePlaceholder: "Insert mulching service image here",
    shortDescription:
      "Forestry mulching grinds vegetation in place, leaving a protective mulch layer with no burn piles and nothing to haul.",
    seoTitle: "Forestry Mulching in Lakeland, FL",
    seoDescription:
      "Professional forestry mulching in Lakeland, FL. We clear land by grinding brush and trees in place: no burn piles, no hauling. Free estimates.",
    processSteps: [
      {
        title: "Property Walkthrough",
        description:
          "We identify which vegetation to clear and which to preserve, and flag any obstacles before the mulcher moves in.",
      },
      {
        title: "Mulch & Grind",
        description:
          "Our forestry mulcher grinds trees, brush, and underbrush directly in place, no pile burning, no hauling required.",
      },
      {
        title: "Ground Cover Layer",
        description:
          "The finished mulch layer stays on site and covers the ground, so there is nothing to haul away.",
      },
    ],
    relatedServices: ["land-clearing", "bush-hogging", "tree-work"],
    galleryPhotos: [
      { src: "mulching/gallery/job-1.jpg", alt: "CAT 275 track loader with a forestry mulching head grinding brush" },
      { src: "mulching/gallery/job-2.jpg", alt: "Side view of a forestry mulcher leaving a layer of ground-up vegetation behind it" },
    ],
    faqs: [
      {
        question: "What is forestry mulching?",
        answer:
          "Forestry mulching is a land clearing method where a specialized machine grinds trees, brush, and undergrowth directly in place, leaving a natural mulch layer on the ground. No burn piles, no hauling — just clean, efficient clearing.",
      },
      {
        question: "Is forestry mulching better than traditional land clearing?",
        answer:
          "For many projects, yes. It is faster, more cost-effective, and leaves the soil protected from erosion. It is ideal when you want to clear vegetation without heavy ground disturbance or hauling costs.",
      },
      {
        question: "Can I build on land after forestry mulching?",
        answer:
          "Forestry mulching is best suited for land that will be used for agriculture, recreation, or pasture. For construction pads requiring grading and compaction, traditional clearing followed by site preparation is typically more appropriate.",
      },
      {
        question: "Does mulching help control invasive plants?",
        answer:
          "It helps as a first step. Mulching removes the growth above ground, but the roots stay in the soil and many invasive plants resprout. Plan on follow-up cutting or treatment to keep them under control.",
      },
    ],
  },
  {
    anchor: "tree-work",
    eyebrow: "Expert Tree Care",
    title: "Tree Work",
    description:
      "Trees add beauty and value to your property, until they become a hazard or stand in the way of your plans. Imagine Land Works handles everything from routine trimming and canopy shaping to full removal of damaged, dead, or unwanted trees. After storms, we can clear fallen trees and debris to help restore access to your property.",
    capabilities: [
      "Tree removal, single trees to full-lot clearing",
      "Crown trimming and canopy shaping for health and clearance",
      "Dead, leaning, and hazardous tree takedown",
      "Storm damage cleanup and emergency tree debris removal",
      "Stump grinding to below-grade for a clean finish",
      "Chip and haul away or leave mulch on-site",
    ],
    cta: "Get a Tree Work Quote",
    image: "tree-work/gallery/job-1.jpg",
    imagePlaceholder: "Insert tree work service image here",
    shortDescription:
      "Tree removal, trimming, stump grinding, and storm cleanup, keeping your property safe and your trees healthy.",
    seoTitle: "Tree Removal in Lakeland, FL",
    seoDescription:
      "Professional tree removal, trimming, and stump grinding in Lakeland, FL. Storm cleanup and hazardous tree takedown. Insured. Free estimates.",
    processSteps: [
      {
        title: "Tree Assessment",
        description:
          "We evaluate each tree's condition, removal complexity, and proximity to structures to plan the safest approach.",
      },
      {
        title: "Removal & Trimming",
        description:
          "Our crew takes down, trims, or shapes trees with precision, protecting surrounding landscaping and structures throughout.",
      },
      {
        title: "Stump & Debris Cleanup",
        description:
          "We grind stumps and chip or haul debris as agreed in your estimate, then clean up the work area.",
      },
    ],
    relatedServices: ["land-clearing", "mulching", "bush-hogging"],
    galleryPhotos: [
      { src: "tree-work/gallery/job-1.jpg", alt: "Crew member in a raised boom lift basket beside a tall tree being taken down in sections" },
      { src: "tree-work/gallery/job-2.jpg", alt: "Crew member in a helmet standing in the basket of a green boom lift among mature trees" },
    ],
    sharePhoto: { src: "tree-work/gallery/job-2.jpg", alt: "Crew member in a helmet standing in the basket of a green boom lift among mature trees" },
    videos: [
      {
        src: "tree-work/tree-removal.mp4",
        poster: "tree-work/video-posters/tree-removal.jpg",
        title: "Taking down a tall tree",
        uploadDate: "2026-12-24",
        duration: "PT11S",
        description: "From a boom lift, our crew cuts the top out of a tall tree and it drops to the ground below.",
      },
      {
        src: "tree-work/chainsaw-cut.mp4",
        poster: "tree-work/video-posters/chainsaw-cut.jpg",
        title: "Cutting a limb up close",
        uploadDate: "2026-12-24",
        duration: "PT13S",
        description: "A crew member in a helmet and ear protection cuts through a large limb with a chainsaw, then the camera shows it on the ground.",
      },
    ],
    beforeAfterPhotos: [
      {
        before: { src: "tree-work/before-after/before-1.jpg", alt: "Large tree hung with Spanish moss in a fenced yard, with a crew member beside it in a lift" },
        after: { src: "tree-work/before-after/after-1.jpg", alt: "The same yard with the tree taken down to a low stump" },
      },
      {
        before: { src: "tree-work/before-after/before-2.jpg", alt: "Gravel drive blocked by a fallen tree and tangled branches" },
        after: { src: "tree-work/before-after/after-2.jpg", alt: "The same gravel drive cleared and open again" },
      },
    ],
    faqs: [
      {
        question: "Do I need a permit to remove trees in Lakeland, FL?",
        answer:
          // Sources: lakelandgov.net/trees and s. 163.045, Florida Statutes (2025), read 2026-12-29.
          "It depends on the tree and the property. The City of Lakeland has tree preservation rules and a tree removal permit application, and unincorporated Polk County has its own habitat and tree preservation rules. State law bars a local permit requirement for a risky tree on a single-family home lot when a certified arborist or Florida landscape architect has documented the risk. Check with your city or county before removing a tree.",
      },
      {
        question: "How do I know if a tree is hazardous?",
        answer:
          "Signs of a hazardous tree include dead or dying branches, a leaning trunk, root damage, fungal growth at the base, and hollow or decayed sections. If you are unsure, we can assess the tree's condition and recommend the safest course of action.",
      },
      {
        question: "Do you offer emergency tree removal after storms?",
        answer:
          "Call us. After a storm we can remove fallen or hanging trees, and we'll tell you how soon we can get there. If a tree is touching a power line, stay away and call your electric utility first.",
      },
      {
        question: "What happens to the wood and debris after removal?",
        answer:
          "We can chip the material and leave it on site as mulch, or haul it away. Larger logs may be set aside if you want to keep them. We confirm your preference before starting and list it in your estimate.",
      },
    ],
  },
  {
    anchor: "pond-cleaning",
    eyebrow: "Restore Your Water Feature",
    title: "Pond Cleaning",
    description:
      "A neglected pond quickly becomes a liability, choked with vegetation, silted up, and inaccessible. Imagine Land Works restores ponds and water features back to a clean, functional state. We remove built-up sediment, clear invasive aquatic plants, clean up the shoreline, and cut access paths so you can enjoy and maintain your water feature going forward.",
    capabilities: [
      "Sediment and silt removal to restore pond depth and capacity",
      "Aquatic vegetation and invasive plant clearing",
      "Shoreline bank shaping and erosion repair",
      "Cattail, lily pad, and hyacinth removal",
      "Access path creation to water's edge for equipment and fishing",
      "Shoreline tree and brush clearing for a clean perimeter",
    ],
    cta: "Schedule a Pond Assessment",
    image: "pond-cleaning/before-after/after-1.jpg",
    imagePlaceholder: "Insert pond cleaning service image here",
    shortDescription:
      "Sediment removal, aquatic vegetation clearing, and shoreline cleanup, restoring your pond to full function.",
    seoTitle: "Pond Cleaning in Lakeland, FL",
    seoDescription:
      "Professional pond cleaning and restoration in Lakeland, FL. Sediment removal, aquatic weed clearing, and shoreline repair. Serving Polk County. Free estimates.",
    processSteps: [
      {
        title: "Pond Assessment",
        description:
          "We evaluate sediment depth, vegetation coverage, and shoreline condition to build a targeted restoration plan.",
      },
      {
        title: "Clear & Dredge",
        description:
          "We remove invasive plants, aquatic weeds, and built-up sediment to restore your pond's depth, clarity, and capacity.",
      },
      {
        title: "Shoreline Finish",
        description:
          "We shape and stabilize the banks, clear brush from the perimeter, and create access paths so the pond stays usable.",
      },
    ],
    relatedServices: ["excavation", "land-clearing", "tree-work"],
    galleryPhotos: [
      { src: "pond-cleaning/gallery/job-1.jpg", alt: "Mini excavator at the edge of a pond beside a large pile of removed vegetation" },
    ],
    beforeAfterPhotos: [
      {
        before: { src: "pond-cleaning/before-after/before-1.jpg", alt: "Pond bank hidden behind tall weeds and brush" },
        after: { src: "pond-cleaning/before-after/after-1.jpg", alt: "The same pond with the bank cleared and open water in view" },
      },
    ],
    faqs: [
      {
        question: "How do I know if my pond needs cleaning?",
        answer:
          "Common signs include shallow water depth, excessive aquatic weeds, murky or foul-smelling water, dying fish, and overgrown or eroded shorelines. If you notice any of these, a pond assessment is a good starting point.",
      },
      {
        question: "What is dredging and do I need it?",
        answer:
          "Dredging is the removal of sediment and silt that has built up on the pond floor over time. It restores the pond's original depth and capacity. If your pond has lost significant depth or is regularly silting over, dredging is likely needed.",
      },
      {
        question: "How do you remove aquatic weeds?",
        answer:
          "We use mechanical removal equipment to physically extract aquatic plants including cattails, water hyacinth, lily pads, and invasive grasses. This avoids chemical treatments. Some aquatic plant removal in Florida needs a permit, so we discuss that before work starts.",
      },
      {
        question: "How often should a pond be cleaned?",
        answer:
          "Most ponds in Florida benefit from a professional cleaning every three to five years, with regular shoreline maintenance in between. Ponds with high nutrient runoff from nearby agriculture or landscaping may need more frequent attention.",
      },
    ],
  },
];
