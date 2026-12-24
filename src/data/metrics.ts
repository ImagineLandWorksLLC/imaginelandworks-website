import { contact } from "@data/contact";
import { serviceCities } from "@data/serviceArea";
import { services } from "@data/services";

export interface Metric {
  stat: string;
  label: string;
  description?: string;
  icon?: string;
}

const daysOpen = contact.hours.flatMap((h) => h.schema?.dayOfWeek ?? []).length;

/**
 * "By the Numbers". Counted from the site's own data, so every figure can be proven.
 * Claims about results (projects completed, satisfaction) need records first:
 * docs/OWNER-DECISIONS.md, item 8.
 */
export const metrics: Metric[] = [
  {
    stat: String(services.length),
    label: "Services Offered",
    description: "From lot clearing to site prep",
    icon: "clipboard-check",
  },
  {
    stat: String(serviceCities.filter((c) => !c.region).length),
    label: "Cities Served",
    description: "Lakeland and nearby communities",
    icon: "location-dot",
  },
  {
    stat: String(daysOpen),
    label: "Days a Week",
    description: "Open Monday through Saturday",
    icon: "calendar-days",
  },
];
