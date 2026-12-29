import type { LEAD_SERVICES } from "@/lib/crm-options";
import {
  type DisplayOffer,
  type ServiceMenu,
} from "@/lib/crm/service-offers";
import { SERVICE_PROBLEMS } from "@/lib/service-problems";

export type ContactBudget = DisplayOffer & {
  detail?: string;
};

export type ContactBudgetList = {
  hint: string;
  offers: ContactBudget[];
};

const MIN_WEBSITE_BUDGET = 3500;
const MAX_WEBSITE_BUDGET = 14000;
const MIN_SEO_BUDGET = 1500;
const MAX_SEO_BUDGET = 7500;

function websiteOffer(
  id: string,
  name: string,
  total: number,
  detail: string,
): ContactBudget {
  if (total < MIN_WEBSITE_BUDGET || total > MAX_WEBSITE_BUDGET) {
    throw new Error(`Website budget ${id} is outside GH₵3,500 to GH₵14,000`);
  }
  return {
    id,
    name,
    total,
    eyebrow: "Website + SEO",
    items: [],
    detail,
  };
}

function seoOffer(
  id: string,
  name: string,
  total: number,
  detail: string,
): ContactBudget {
  if (total < MIN_SEO_BUDGET || total > MAX_SEO_BUDGET) {
    throw new Error(`SEO budget ${id} is outside GH₵1,500 to GH₵7,500`);
  }
  return {
    id,
    name,
    total,
    eyebrow: "SEO",
    items: [],
    detail,
  };
}

function websiteProblemBudgets(problem: string): ContactBudgetList | null {
  const problems = SERVICE_PROBLEMS["Website + SEO"].problems;

  if (problem === problems[0]?.problem) {
    return {
      hint: "This site is already live. Choose the budget for making it bring paying customers.",
      offers: [
        websiteOffer(
          "convert-buttons",
          "Moderate Fix",
          3500,
          "Rewrite the top headline and add one-tap WhatsApp and call buttons.",
        ),
        websiteOffer(
          "convert-trust",
          "Full Fix",
          8399,
          "Add reviews, photos of the work, and clear pricing so visitors can buy.",
        ),
        websiteOffer(
          "convert-local",
          "Comprehensive Fix",
          12500,
          "Rebuild the selling pages and connect the site to the Google Business Profile.",
        ),
      ],
    };
  }

  if (problem === problems[1]?.problem) {
    return {
      hint: "A new website. Choose the budget that matches the work the site has to do.",
      offers: [
        websiteOffer(
          "new-starter",
          "Moderate Fix",
          3500,
          "A clean mobile-friendly site with domain, hosting, and a way to enquire.",
        ),
        websiteOffer(
          "new-business",
          "Full Fix",
          8399,
          "Products, services, prices, FAQs, and inquiry forms on one shareable site.",
        ),
        websiteOffer(
          "new-complete",
          "Comprehensive Fix",
          14000,
          "A fuller site with search setup, hosting, and room for booking or payment later.",
        ),
      ],
    };
  }

  if (problem === problems[2]?.problem) {
    return {
      hint: "The site is live but slow or hard to use on phones. Choose the budget for that work.",
      offers: [
        websiteOffer(
          "speed-cleanup",
          "Moderate Fix",
          3500,
          "Compress heavy images and clean bloated code so pages open on mobile data.",
        ),
        websiteOffer(
          "phone-repair",
          "Full Fix",
          6500,
          "Fix buttons, forms, and overlapping layouts, then activate HTTPS.",
        ),
        websiteOffer(
          "mobile-rebuild",
          "Comprehensive Fix",
          9500,
          "Rebuild the phone layout and update outdated plugins and themes.",
        ),
      ],
    };
  }

  if (problem === problems[3]?.problem) {
    return {
      hint: "Customers need to pay on the website. Choose the budget for taking payment on the page.",
      offers: [
        websiteOffer(
          "pay-checkout",
          "Moderate Fix",
          7500,
          "Add MTN, Telecel, AT, or card payment so buyers finish on the page.",
        ),
        websiteOffer(
          "pay-orders",
          "Full Fix",
          11000,
          "Two-step checkout, digital receipts, and instant order notifications.",
        ),
        websiteOffer(
          "pay-shop",
          "Comprehensive Fix",
          14000,
          "Payment, delivery timelines, and refund details on a shop or booking site.",
        ),
      ],
    };
  }

  return null;
}

function seoProblemBudgets(problem: string): ContactBudgetList | null {
  const problems = SERVICE_PROBLEMS.SEO.problems;

  if (problem === problems[0]?.problem) {
    return {
      hint: "Choose the budget for ranking ahead of competitors on Google.",
      offers: [
        seoOffer(
          "rank-keywords",
          "Moderate Fix",
          1500,
          "Find the search words buyers type and rewrite the main page titles.",
        ),
        seoOffer(
          "rank-pages",
          "Full Fix",
          3500,
          "Rewrite titles and headings, and fix technical issues that block ranking.",
        ),
        seoOffer(
          "rank-authority",
          "Comprehensive Fix",
          7500,
          "Keyword, page, technical, and link work so the business can lead those searches.",
        ),
      ],
    };
  }

  if (problem === problems[1]?.problem) {
    return {
      hint: "Choose the budget for keeping leads coming after ad spend stops.",
      offers: [
        seoOffer(
          "organic-pages",
          "Moderate Fix",
          2000,
          "Create lasting service pages that keep bringing visitors after ads stop.",
        ),
        seoOffer(
          "organic-answers",
          "Full Fix",
          4500,
          "Publish answers to buyer questions and strengthen the core pages.",
        ),
        seoOffer(
          "organic-track",
          "Comprehensive Fix",
          7500,
          "Build the organic pages and track which searches bring real inquiries.",
        ),
      ],
    };
  }

  if (problem === problems[2]?.problem) {
    return {
      hint: "Choose the budget for being found by people nearby.",
      offers: [
        seoOffer(
          "local-profile",
          "Moderate Fix",
          1500,
          "Set up and verify the Google Business Profile for Maps and Search.",
        ),
        seoOffer(
          "local-cities",
          "Full Fix",
          4000,
          "Optimize the listing and target nearby city searches.",
        ),
        seoOffer(
          "local-complete",
          "Comprehensive Fix",
          6500,
          "Listing, local searches, reviews, hours, photos, and call or WhatsApp links.",
        ),
      ],
    };
  }

  if (problem === problems[3]?.problem) {
    return {
      hint: "Choose the budget for turning visitors into buyers.",
      offers: [
        seoOffer(
          "intent-keywords",
          "Moderate Fix",
          2500,
          "Remove broad keywords that attract visitors who are not ready to buy.",
        ),
        seoOffer(
          "intent-pages",
          "Full Fix",
          5000,
          "Target high-intent searches and match each page to a buyer need.",
        ),
        seoOffer(
          "intent-leads",
          "Comprehensive Fix",
          7500,
          "Buyer-intent pages, clear next steps, and tracking of real leads and sales.",
        ),
      ],
    };
  }

  return null;
}

function crmBudgets(): ContactBudgetList {
  return {
    hint: "Choose the team size. The amount is paid each month.",
    offers: [
      {
        id: "crm-team-3",
        name: "Team 3",
        total: 200,
        period: "/ month",
        eyebrow: "CRM",
        items: [],
      },
      {
        id: "crm-team-6",
        name: "Team 6",
        total: 1500,
        period: "/ month",
        eyebrow: "CRM",
        items: [],
      },
      {
        id: "crm-team-10",
        name: "Team 10+",
        total: 2500,
        period: "/ month",
        eyebrow: "CRM",
        items: [],
      },
    ],
  };
}

function problemList(problem: string | readonly string[] | null): string[] {
  if (!problem) return [];
  return (Array.isArray(problem) ? problem : [problem]).filter(Boolean);
}

function highestOfferTotal(list: ContactBudgetList) {
  return Math.max(...list.offers.map((offer) => offer.total ?? 0), 0);
}

function combinedProblemBudgets(
  problems: string[],
  lookup: (problem: string) => ContactBudgetList | null,
): ContactBudgetList | null {
  const lists = problems
    .map((problem) => lookup(problem))
    .filter((list): list is ContactBudgetList => Boolean(list?.offers.length));
  if (!lists.length) return null;
  if (lists.length === 1) return lists[0];
  const chosen = lists.reduce((best, current) =>
    highestOfferTotal(current) > highestOfferTotal(best) ? current : best,
  );
  return {
    ...chosen,
    hint: "You selected more than one problem. Choose the budget for this combined fix.",
  };
}

export function contactBudgetsFor(
  service: (typeof LEAD_SERVICES)[number] | null,
  problem: string | readonly string[] | null,
  _menus: ServiceMenu[],
  fallbackMenu: ServiceMenu | null,
): ContactBudgetList {
  const problems = problemList(problem);

  if (service === "Website + SEO" && problems.length) {
    const mapped = combinedProblemBudgets(problems, websiteProblemBudgets);
    if (mapped?.offers.length) return mapped;
  }

  if (service === "SEO" && problems.length) {
    const mapped = combinedProblemBudgets(problems, seoProblemBudgets);
    if (mapped?.offers.length) return mapped;
  }

  if (service === "Customers management software (CRM)" && problems.length) {
    return crmBudgets();
  }

  return {
    hint: fallbackMenu
      ? `${fallbackMenu.note} Choose the offer that fits this fix.`
      : "Choose the offer that fits this fix.",
    offers: fallbackMenu?.offers ?? [],
  };
}
