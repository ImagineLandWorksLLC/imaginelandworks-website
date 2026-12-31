export interface ServiceLeadPhoto {
  /** Relative to src/assets/images/services/. */
  src: string;
  alt: string;
  /** Shown under the photo. Say what the photo really shows, above all when it is from another kind of job. */
  caption: string;
  /** CSS object-position, so the machine stays in view when the photo is cropped. */
  position?: string;
}

export interface Service {
  title: string;
  description: string;
  icon: string;
  anchor: string;
  /** The three main services: shown large, with a photo. The rest are a compact list. */
  featured?: boolean;
  leadPhoto?: ServiceLeadPhoto;
}

/** In order of importance. The home page, /services/ and city pages all follow this order. */
export const services: Service[] = [
  {
    title: "Land Clearing",
    description:
      "We remove trees, brush and overgrowth to get your property ready for building, farming or simply using it again.",
    icon: "mountain-sun",
    anchor: "land-clearing",
    featured: true,
    // Stand-in from a site preparation job until there is a photo of clearing itself.
    leadPhoto: {
      src: "site-preparation/gallery/job-1.jpg",
      alt: "Imagine Land Works track loader beside a cleared, leveled lot bordered by trees",
      caption: "Cleared and leveled lot, a site prep job",
      position: "80% 60%",
    },
  },
  {
    title: "Excavation",
    description: "We dig foundations, trenches, ponds and drainage.",
    icon: "digging",
    anchor: "excavation",
    featured: true,
    // Stand-in from a pond job until there is a photo of digging.
    leadPhoto: {
      src: "pond-cleaning/gallery/job-1.jpg",
      alt: "Mini excavator at the edge of a pond beside a large pile of removed vegetation",
      caption: "Mini excavator pulling weeds from a pond bank",
      position: "80% 45%",
    },
  },
  {
    title: "Forestry Mulching",
    description: "We grind brush and trees where they stand. No burn piles and nothing to haul.",
    icon: "tree",
    anchor: "mulching",
    featured: true,
    leadPhoto: {
      src: "mulching/gallery/job-1.jpg",
      alt: "CAT 275 track loader with a forestry mulching head grinding brush",
      caption: "Grinding brush where it stands",
      position: "50% 55%",
    },
  },
  {
    title: "Site Preparation",
    description: "Grading, leveling and compacting to get your site ready for construction.",
    icon: "ruler-combined",
    anchor: "site-preparation",
  },
  {
    title: "Bush Hogging",
    description: "Brush mowing for overgrown fields, fence lines and right-of-ways.",
    icon: "tractor",
    anchor: "bush-hogging",
  },
  {
    title: "Tree Work",
    description: "Tree trimming, removal and stump grinding, plus cleanup of fallen trees after storms.",
    icon: "tree",
    anchor: "tree-work",
  },
  {
    title: "Concrete & Debris Removal",
    description: "Breaking out and hauling away concrete slabs, driveways, patios and footings.",
    icon: "hammer",
    anchor: "demolition",
  },
  {
    title: "Pond Cleaning",
    description: "Removing weeds, sediment and shoreline overgrowth from ponds.",
    icon: "water",
    anchor: "pond-cleaning",
  },
  {
    title: "Lawn Care",
    description: "Lawn mowing, watering system setup and sod installation for homes and businesses.",
    icon: "leaf",
    anchor: "lawn-care",
  },
];
