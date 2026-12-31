export interface EquipmentItem {
  name: string;
  /** Filename only from src/assets/images/equipment/. Omit until a real photo exists. */
  image?: string;
  use: string;
}

export const equipmentList: EquipmentItem[] = [
  {
    name: "Skid Steer",
    image: "skid-steer.jpg",
    use: "Clears brush, grades and moves material. Fits in tight spaces.",
  },
  {
    name: "Forestry Mulcher",
    image: "forestry-mulcher.jpg",
    use: "Grinds trees and brush where they stand and leaves mulch on the ground.",
  },
  {
    name: "Mini Excavator",
    image: "mini-excavator.jpg",
    use: "Digs trenches, footers and drainage in yards a full-size excavator can't reach.",
  },
  {
    name: "Excavator",
    image: "excavator.jpg",
    use: "Digs foundations and ponds and breaks concrete on larger sites.",
  },
  {
    name: "Bulldozer",
    image: "bulldozer.jpg",
    use: "Pushes soil and debris and levels large areas.",
  },
  {
    name: "Dump Truck",
    use: "Hauls debris, soil and fill to and from the site.",
  },
  {
    name: "Boom Lift",
    image: "boom-lift.jpg",
    use: "Raises our crew to high limbs for trimming and tree removal.",
  },
];
