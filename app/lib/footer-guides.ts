import { GUIDE_LINKS } from "./guide-links";
import { QUERY_GUIDE_LINKS } from "./query-guide-links";

export const FOOTER_GUIDES = [
  { name: "Website cost in Accra", path: "/insights/website-cost-in-accra" },
  { name: "Software cost in Ghana", path: "/insights/software-development-cost-in-ghana" },
  { name: "Web design in Kumasi", path: "/insights/web-design-in-kumasi" },
  { name: "Website cost in Kumasi", path: "/insights/website-cost-in-kumasi" },
  { name: "Web design in Tema", path: "/insights/web-design-in-tema" },
  { name: "Web design in Takoradi", path: "/insights/web-design-in-takoradi" },
  { name: "Web design in Tamale", path: "/insights/web-design-in-tamale" },
] as const;

export const FOOTER_ALL_GUIDES = [...QUERY_GUIDE_LINKS, ...FOOTER_GUIDES, ...GUIDE_LINKS].filter(
  (guide, index, list) => list.findIndex((item) => item.path === guide.path) === index,
);
