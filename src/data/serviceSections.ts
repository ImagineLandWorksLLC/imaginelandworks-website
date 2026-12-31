import type { FAQ } from "@data/faqs";
import { estimateServices } from "@data/estimator";
import { services } from "@data/services";
import { formatMoney } from "@utils/estimate";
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
  title: string;
  description: string;
  capabilities: string[];
  /** Photo beside the service on /services/, relative to src/assets/images/services/. Its description
      comes from the gallery entry for the same file. */
  image?: string;
  /** Photo in the page's hero, with the part to keep in view (CSS object-position). */
  hero?: {
    src: string;
    position: string;
    /** Needed when the photo is from another kind of job. */
    caption?: string;
  };
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  processSteps: { title: string; description: string }[];
  relatedServices: string[];
  faqs: FAQ[];
  /** One line of links to a related page: **bold** and same-site [links](/page/) (src/utils/richText.ts). */
  seeAlso?: string;
  /** General service photos shown in the PhotoGallery section. Add as photos become available. */
  galleryPhotos?: ServicePhoto[];
  /** Photo shown when the page is shared, cropped wide. Defaults to the first gallery photo. */
  sharePhoto?: ServicePhoto;
  /** Short job videos, shown on the service page and in the gallery. */
  videos?: ServiceVideo[];
  /** Pairs for the BeforeAfterGrid slider. Both photos must show the same place. */
  beforeAfterPhotos?: BeforeAfterPair[];
}

// The approved rates, so this answer always matches the calculator.
const clearing = estimateServices.find((s) => s.slug === "land-clearing")!;
const landClearingPriceAnswer = `Our planning range is ${formatMoney(clearing.ratePerAcreLow)}–${formatMoney(clearing.ratePerAcreHigh)} per acre, with a minimum project charge of ${formatMoney(clearing.minLow)}–${formatMoney(clearing.minHigh)}. It is not a quote. Your price depends on the size of the area, the trees and brush, access and what happens to the debris. We look at the property and put the scope and price in writing before any work begins.`;

const sections: ServiceSectionData[] = [
  {
    anchor: "lawn-care",
    hero: { src: "lawn-care/gallery/job-2.jpg", position: "55% 15%" },
    title: "Lawn Care",
    description:
      "We mow, install sod and set up watering systems for homes and businesses.",
    shortDescription:
      "Mowing, watering systems and sod for residential and commercial lawns.",
    capabilities: [
      "Mowing and edge trimming to consistent height",
      "Irrigation and watering system setup",
      "Sod installation and grading",
      "Lawn debris cleanup and haul-away",
      "Seasonal lawn care planning",
    ],
    image: "lawn-care/gallery/job-2.jpg",
    seoTitle: "Lawn Care in Lakeland, FL",
    seoDescription:
      "Lawn mowing, watering system setup and sod installation in Lakeland, FL and nearby areas. Call Imagine Land Works for a free estimate.",
    processSteps: [
      {
        title: "Property Assessment",
        description:
          "We walk the property to evaluate lawn size, condition, soil, and your specific maintenance goals.",
      },
      {
        title: "Lawn Service",
        description:
          "We mow, set up watering or lay sod as agreed.",
      },
      {
        title: "Final Inspection",
        description:
          "We inspect finished work with you and provide guidance on keeping your lawn healthy between visits.",
      },
    ],
    relatedServices: ["mulching", "land-clearing", "site-preparation"],
    galleryPhotos: [
      { src: "lawn-care/gallery/job-1.jpg", alt: "Freshly mowed backyard with clean mowing stripes" },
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
    seeAlso:
      "Read [what changes the cost of clearing land](/resources/land-clearing-cost-florida/). Not building? [Forestry mulching](/services/mulching/) usually costs less.",
    image: "land-clearing/gallery/job-1.jpg",
    hero: { src: "land-clearing/gallery/job-1.jpg", position: "65% 40%" },
    title: "Land Clearing",
    description:
      "We clear trees, brush and overgrowth to get your property ready for building, farming or simply using it again. That includes house lots, vacant lots and larger acreage. Stump work, grading and hauling are available too. Your written estimate lists exactly what your job includes.",
    capabilities: [
      "Brush and shrub removal",
      "Tree removal including large-diameter hardwoods",
      "Stump grinding and root mass extraction",
      "Chipping on site, or hauling debris away",
      "Site walks before and after the work",
    ],
    shortDescription:
      "We clear trees, brush and overgrowth. Stump grinding, grading and hauling are available when your project needs them.",
    seoTitle: "Land Clearing in Lakeland, FL",
    seoDescription:
      "Lot and land clearing in Lakeland, FL, for home sites and overgrown property. See planning prices per acre and what a job can include. Free estimates.",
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
    galleryPhotos: [
      { src: "land-clearing/gallery/job-1.jpg", alt: "Deere backhoe at the edge of the woods behind uprooted stumps, roots and brush" },
      { src: "land-clearing/gallery/job-2.jpg", alt: "Two crew members with a Deere mulching machine and a CAT track loader beside a cut tree and its stump" },
      { src: "land-clearing/gallery/job-3.jpg", alt: "Kubota mini excavator among cut vines and branches in front of overgrown trees" },
      { src: "land-clearing/gallery/job-4.jpg", alt: "Two large piles of stumps and roots on a cleared sandy lot" },
      { src: "land-clearing/gallery/job-5.jpg", alt: "Kubota excavator on a partly cleared lot with a stump, brush piles and a burning debris pile behind it" },
    ],
    faqs: [
      {
        question: "How much does land clearing cost in Lakeland, FL?",
        answer:
          landClearingPriceAnswer,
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
    seeAlso:
      "Trees or brush still on the lot? Start with [lot clearing](/services/land-clearing/).",
    hero: { src: "site-preparation/gallery/job-2.jpg", position: "45% 50%" },
    title: "Site Preparation",
    description:
      "We grade, level and compact your lot and shape rough drainage, so the contractors who follow have a prepared surface to work from. We work from your plans and list the scope in your written estimate.",
    capabilities: [
      "Grading for even, stable surfaces",
      "Land leveling for residential and commercial lots",
      "Soil compaction to the specs in your plans",
      "House pad and building pad construction",
      "Rough drainage layout and swale preparation",
      "Final site inspection before handoff to your builder",
    ],
    image:
      "site-preparation/gallery/job-2.jpg",
    shortDescription:
      "Grading, leveling, compaction and rough drainage to get your lot ready to build on.",
    seoTitle: "Site Preparation in Lakeland, FL",
    seoDescription:
      "Site preparation in Lakeland, FL: grading, leveling, compaction, house pads and rough drainage for homes and commercial lots. Free estimates.",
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
      { src: "site-preparation/gallery/job-7.jpg", alt: "Open-sided pole barn standing on freshly graded ground" },
      { src: "site-preparation/gallery/job-8.jpg", alt: "CAT track loader scooping soil dropped by a dump truck" },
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
    hero: { src: "demolition/gallery/job-7.jpg", position: "50% 60%" },
    title: "Concrete & Debris Removal",
    description:
      "We break out and haul away concrete slabs, driveways, patios, sidewalks and footings.",
    capabilities: [
      "Concrete slab and footing removal",
      "Driveway, patio and sidewalk removal",
      "Breaking out concrete with hydraulic breaker attachments",
      "Complete debris hauling and site cleanout",
      "Locating marked utilities before breaking ground",
      "Leaving a clean, cleared area ready for grading or new work",
    ],
    image: "demolition/gallery/job-2.jpg",
    shortDescription:
      "We break out and haul away concrete slabs, driveways, patios and footings. Hauling the concrete is included.",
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
          "Yes. Underground utilities are located and marked before any breaking or digging starts.",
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
    title: "Bush Hogging",
    description:
      "We cut tall grass and brush on fields, fence lines and right-of-ways, for property owners, farmers and developers.",
    capabilities: [
      "Tall grass and thick brush cutting",
      "Overgrowth removal along fence lines and property borders",
      "Pasture reclaiming for agricultural or recreational use",
      "Right-of-way and easement maintenance",
      "Small lots through multi-acre parcels",
    ],
    shortDescription:
      "Brush mowing for overgrown fields, fence lines and right-of-ways.",
    seoTitle: "Bush Hogging in Lakeland, FL",
    seoDescription:
      "Bush hogging in Lakeland, FL: brush cutting for fields, fence lines and pastures across Polk County. Free estimates from Imagine Land Works.",
    processSteps: [
      {
        title: "Acreage Assessment",
        description:
          "We walk or drive your property to assess terrain, density of growth, and any obstacles before scheduling equipment.",
      },
      {
        title: "Heavy-Duty Mowing",
        description:
          "Our track-driven or tractor-mounted bush hog cuts through tall grass, dense brush, and overgrowth.",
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
          "From lots under an acre to multi-acre parcels and commercial right-of-ways. Tell us the size and we'll confirm it's a fit.",
      },
      {
        question: "Can you bush hog close to fences, trees, and structures?",
        answer:
          "Yes. We work around fence lines, tree bases, and property boundaries. Point out anything you want kept before we start.",
      },
      {
        question: "What's the difference between bush hogging and land clearing?",
        answer:
          "Bush hogging cuts down overgrown grass, brush, and light vegetation with a rotary mower attachment. Land clearing removes trees and brush, with stump work included when your written estimate lists it. Bush hogging suits upkeep and light reclaiming. Land clearing suits getting a site ready to build on.",
      },
    ],
  },
  {
    anchor: "excavation",
    seeAlso:
      "See [what affects excavation pricing in Polk County](/resources/excavation-pricing-factors-polk-county/).",
    hero: {
      src: "site-preparation/gallery/job-5.jpg",
      position: "92% 60%",
      caption: "Excavator and track loader on an open lot",
    },
    title: "Excavation",
    description:
      "We dig foundations, trenches for your utility contractor, retention ponds and drainage channels. For utility lines, we dig the trench and your utility contractor installs the lines.",
    capabilities: [
      "Trenches dug to spec, ready for your utility contractor's water, sewer, electrical, or fiber lines",
      "Deep digging for residential and commercial foundations",
      "Retention pond and drainage ditch excavation",
      "Underground access excavation for utility contractor installation",
      "Grading cuts and slope work for drainage compliance",
      "Tight-access excavation with compact equipment available",
    ],
    shortDescription:
      "Digging for foundations, trenches, ponds and drainage.",
    seoTitle: "Excavation Contractor in Lakeland, FL",
    seoDescription:
      "Excavation in Lakeland, FL: foundation digging, trenching, ponds and drainage work. Insured. Free estimates from Imagine Land Works.",
    processSteps: [
      {
        title: "Dig Plan Review",
        description:
          "We review your site plans, utility maps, and depth requirements before we start digging.",
      },
      {
        title: "Excavation",
        description:
          "We dig to the dimensions and depths in your plans, whether that's a foundation, trench, pond, or drainage channel.",
      },
      {
        title: "Grade & Backfill",
        description:
          "We backfill and grade the surrounding area as agreed in your estimate, then walk the finished work with you.",
      },
    ],
    relatedServices: ["site-preparation", "land-clearing", "pond-cleaning"],
    galleryPhotos: [
      { src: "excavation/gallery/job-1.jpg", alt: "Mini excavator with its bucket raised on an overgrown slope" },
      { src: "excavation/gallery/job-2.jpg", alt: "Kubota excavator beside an uprooted tree with a large root ball and a mound of sand" },
      { src: "excavation/gallery/job-3.jpg", alt: "Pickup truck towing a Kubota mini excavator on a trailer" },
      { src: "excavation/gallery/job-4.jpg", alt: "Flatbed truck towing a backhoe on a trailer at dusk" },
    ],
    faqs: [
      {
        question: "What types of excavation projects do you handle?",
        answer:
          "We handle foundation digging, trench excavation for utility contractors (water, sewer, electric, fiber), retention pond excavation, drainage channel work, and grading cuts for residential and commercial projects. For utility lines, we dig the trench and your utility contractor installs the lines.",
      },
      {
        question: "Do you call 811 before digging?",
        answer:
          "Yes. Florida law requires an 811 locate request before digging, and we do it on every job.",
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
    seeAlso:
      "Planning to build? See [land clearing for a building site](/services/land-clearing/).",
    hero: { src: "mulching/gallery/job-2.jpg", position: "40% 60%" },
    title: "Forestry Mulching",
    description:
      "Forestry mulching grinds trees, brush and underbrush where they stand and leaves a layer of mulch on the ground. There are no burn piles and nothing to haul away.",
    capabilities: [
      "Forestry mulching with track-driven mulcher equipment",
      "Underbrush and invasive species removal",
      "Firebreak creation along property perimeters",
      "Selective clearing that preserves desirable trees",
      "Mulch layer left in place to cover the soil",
      "No burn piles and no hauling of cleared material",
    ],
    image:
      "mulching/gallery/job-2.jpg",
    shortDescription:
      "We grind brush and trees where they stand and leave the mulch on the ground. No burn piles and nothing to haul.",
    seoTitle: "Forestry Mulching in Lakeland, FL",
    seoDescription:
      "Forestry mulching and brush clearing in Lakeland, FL. We grind brush and trees in place, with no burn piles and no hauling. Free estimates.",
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
      { src: "mulching/gallery/job-3.jpg", alt: "Deere 333G track loader with a mulching head working through thick woods" },
    ],
    faqs: [
      {
        question: "What is forestry mulching?",
        answer:
          "Forestry mulching is a land clearing method where a specialized machine grinds trees, brush, and undergrowth directly in place, leaving a mulch layer on the ground. There are no burn piles and no hauling.",
      },
      {
        question: "Is forestry mulching better than traditional land clearing?",
        answer:
          "It depends on what comes next. It often costs less when you don't need the ground disturbed or debris hauled, and the mulch helps protect the soil. If you plan to build, traditional clearing is usually the better start.",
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
    hero: { src: "tree-work/gallery/job-1.jpg", position: "55% 25%" },
    title: "Tree Work",
    description:
      "We trim trees and remove damaged, dead or unwanted ones. After a storm, we clear fallen trees and debris to help restore access to your property.",
    capabilities: [
      "Tree removal, single trees to full-lot clearing",
      "Trimming for clearance",
      "Dead, leaning, and hazardous tree takedown",
      "Storm damage cleanup and fallen tree removal",
      "Stump grinding to below-grade for a clean finish",
      "Chip and haul away or leave mulch on-site",
    ],
    image: "tree-work/gallery/job-1.jpg",
    shortDescription:
      "Tree removal, trimming, stump grinding and storm cleanup.",
    seoTitle: "Tree Removal in Lakeland, FL",
    seoDescription:
      "Tree removal, trimming and stump grinding in Lakeland, FL. Storm cleanup and hazardous tree takedown. Insured. Free estimates.",
    processSteps: [
      {
        title: "Tree Assessment",
        description:
          "We evaluate each tree's condition, removal complexity, and proximity to structures to plan the safest approach.",
      },
      {
        title: "Removal & Trimming",
        description:
          "We trim or take down trees, taking care around landscaping and structures.",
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
      { src: "tree-work/gallery/job-3.jpg", alt: "Crew member cutting the base of a large tree while a track loader's grapple rests against the trunk" },
      { src: "tree-work/gallery/job-4.jpg", alt: "Green Avant loader carrying a large stump with its roots attached" },
      { src: "tree-work/gallery/job-5.jpg", alt: "Large bare oak with broken limbs standing beside power lines" },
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
        question: "Can you remove fallen trees after a storm?",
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
    hero: { src: "pond-cleaning/before-after/after-1.jpg", position: "50% 60%" },
    title: "Pond Cleaning",
    description:
      "We remove built-up sediment and aquatic plants, clean up the shoreline and cut access paths to the water.",
    capabilities: [
      "Sediment and silt removal to restore pond depth and capacity",
      "Aquatic vegetation and invasive plant clearing",
      "Shoreline bank shaping and erosion repair",
      "Cattail, lily pad, and hyacinth removal",
      "Access path creation to water's edge for equipment and fishing",
      "Shoreline tree and brush clearing for a clean perimeter",
    ],
    image: "pond-cleaning/before-after/after-1.jpg",
    shortDescription:
      "Sediment removal, aquatic plant clearing and shoreline cleanup.",
    seoTitle: "Pond Cleaning in Lakeland, FL",
    seoDescription:
      "Pond cleaning in Lakeland, FL: sediment removal, aquatic weed clearing and shoreline work. Serving Polk County. Free estimates from Imagine Land Works.",
    processSteps: [
      {
        title: "Pond Assessment",
        description:
          "We evaluate sediment depth, vegetation coverage, and shoreline condition to plan the work.",
      },
      {
        title: "Clear & Dredge",
        description:
          "We remove invasive plants, aquatic weeds, and built-up sediment to restore your pond's depth and capacity.",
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
          "Most ponds in Florida benefit from a cleaning every three to five years, with regular shoreline maintenance in between. Ponds with high nutrient runoff from nearby agriculture or landscaping may need more frequent attention.",
      },
    ],
  },
];

/** In the order of services.ts, so /services/ and the home page agree. */
export const serviceSections: ServiceSectionData[] = services.map((service) => {
  const section = sections.find((s) => s.anchor === service.anchor);
  if (!section) throw new Error(`serviceSections.ts: no content for "${service.anchor}"`);
  return section;
});

const photos = sections.flatMap((s) => [
  ...(s.galleryPhotos ?? []),
  ...(s.beforeAfterPhotos ?? []).flatMap((pair) => [pair.before, pair.after]),
]);

/** What a service photo shows, from its gallery entry. Throws on a file that has none. */
export function photoAlt(src: string): string {
  const photo = photos.find((p) => p.src === src);
  if (!photo) throw new Error(`serviceSections.ts: no description for photo "${src}"`);
  return photo.alt;
}
