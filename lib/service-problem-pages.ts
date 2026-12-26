import { LEAD_SERVICES } from "@/lib/crm-options";
import { SERVICE_PROBLEMS, type ServiceProblem } from "@/lib/service-problems";

export const PROBLEM_SERVICE_SLUGS = {
  "Website + SEO": "website",
  SEO: "seo",
  "Virtual tour website": "virtual-tour",
  "Customers management software (CRM)": "crm",
  "Mobile App": "mobile-app",
} as const satisfies Record<(typeof LEAD_SERVICES)[number], string>;

export const SERVICE_SLUG_TO_LEAD = {
  website: "Website + SEO",
  seo: "SEO",
  "virtual-tour": "Virtual tour website",
  crm: "Customers management software (CRM)",
  "mobile-app": "Mobile App",
  ecommerce: "Website + SEO",
} as const;

const SERVICE_LABEL: Record<(typeof LEAD_SERVICES)[number], string> = {
  "Website + SEO": "Website",
  SEO: "SEO",
  "Virtual tour website": "Virtual tour",
  "Customers management software (CRM)": "CRM",
  "Mobile App": "Mobile app",
};

const PAGE_TITLES: Record<string, string> = {
  "website-not-bringing-paying-customers": "Website not bringing paying customers",
  "no-website-for-your-business": "No website for your business",
  "website-slow-on-phones": "Website slow on phones",
  "website-does-not-take-payments": "Website does not take payments",
  "competitors-rank-first-on-google": "Competitors rank first on Google",
  "leads-stop-when-ads-stop": "Leads stop when ads stop",
  "local-customers-cannot-find-you": "Local customers cannot find you",
  "visitors-not-ready-to-buy": "Website visitors not ready to buy",
  "photos-do-not-show-the-space": "Photos do not show the space",
  "remote-clients-cannot-inspect": "Remote clients cannot inspect the place",
  "unserious-visitors-waste-time": "Unserious visitors waste viewing time",
  "website-looks-like-competitors": "Website looks like every competitor",
  "customers-scattered-across-chats": "Customers scattered across chats",
  "missed-follow-ups-on-quotes": "Missed follow-ups on quotes",
  "cannot-track-who-has-paid": "Cannot track who has paid",
  "salesperson-leaves-with-customers": "Salesperson leaves with customers",
  "customers-buy-once-and-forget": "Customers buy once and forget",
  "social-posts-get-buried": "Social posts get buried",
  "phone-browser-feels-slow": "Phone browser feels slow",
  "competitors-look-more-established": "Competitors look more established",
};

export type ServiceProblemPage = {
  service: (typeof LEAD_SERVICES)[number];
  serviceSlug: string;
  serviceLabel: string;
  slug: string;
  path: string;
  title: string;
  problem: string;
  fixes: readonly string[];
  description: string;
  lead: string;
};

function pageFor(
  service: (typeof LEAD_SERVICES)[number],
  item: ServiceProblem,
): ServiceProblemPage {
  const serviceSlug = PROBLEM_SERVICE_SLUGS[service];
  const serviceLabel = SERVICE_LABEL[service];
  const title = PAGE_TITLES[item.slug] ?? item.problem;
  return {
    service,
    serviceSlug,
    serviceLabel,
    slug: item.slug,
    path: `/services/${serviceSlug}/${item.slug}`,
    title,
    problem: item.problem,
    fixes: item.fixes,
    description: `${item.problem} Skytech Ghana in Accra explains the ${serviceLabel} fix and the next step a customer can take.`,
    lead: `Skytech Ghana in Accra works on this ${serviceLabel} problem. The fix is the work below, so a customer can ask, book, or pay without waiting in a chat.`,
  };
}

export const SERVICE_PROBLEM_PAGES: ServiceProblemPage[] = LEAD_SERVICES.flatMap((service) =>
  SERVICE_PROBLEMS[service].problems.map((item) => pageFor(service, item)),
);

export function serviceProblemPagesForSlug(serviceSlug: string) {
  const service = SERVICE_SLUG_TO_LEAD[serviceSlug as keyof typeof SERVICE_SLUG_TO_LEAD];
  if (!service) return [];
  const canonicalSlug = PROBLEM_SERVICE_SLUGS[service];
  return SERVICE_PROBLEM_PAGES.filter((page) => page.serviceSlug === canonicalSlug);
}

export function serviceProblemPage(serviceSlug: string, problemSlug: string) {
  return SERVICE_PROBLEM_PAGES.find(
    (page) => page.serviceSlug === serviceSlug && page.slug === problemSlug,
  );
}
