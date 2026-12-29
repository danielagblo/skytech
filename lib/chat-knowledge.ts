import { getFAQs } from "@/app/lib/faqs";
import { getFilmServices } from "@/app/lib/services";
import { getPricing } from "@/app/lib/pricing";
import { getSettings } from "@/app/lib/settings";
import { homeFaqs } from "@/components/skytech/sections/home/HomeFaq";
import { serviceDetails } from "@/components/skytech/sections/pages/service-details";
import { CITY_SEARCH_FAQS } from "@/app/lib/city-search-notes";
import { GUIDE_FAQS } from "@/app/lib/guide-articles";
import { QUERY_GUIDE_FAQS } from "@/app/lib/query-guides";
import { WEBSITE_SEARCH_FAQS } from "@/app/lib/website-search-notes";
import { SERVICE_PROBLEM_PAGES } from "@/lib/service-problem-pages";

export type ChatKnowledgeHit = {
  answer: string;
  question: string;
  href?: string;
  source: string;
};

type KnowledgeItem = ChatKnowledgeHit & {
  haystack: string;
};

const STOP = new Set([
  "the",
  "and",
  "for",
  "you",
  "your",
  "our",
  "are",
  "was",
  "with",
  "this",
  "that",
  "from",
  "have",
  "has",
  "does",
  "did",
  "can",
  "will",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "how",
  "about",
  "into",
  "than",
  "then",
  "them",
  "they",
  "their",
  "there",
  "please",
  "need",
  "want",
  "skytech",
  "ghana",
]);

function tokens(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9₵+\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

function formatPrice(price: string, interval?: string) {
  const amount = Number(String(price).replace(/[^0-9.]/g, ""));
  const money =
    Number.isFinite(amount) && amount > 0
      ? `GH₵${amount.toLocaleString("en-GH")}`
      : price.trim();
  const period = interval?.trim();
  if (!period) return money;
  if (period.startsWith("/")) return `${money} ${period}`;
  if (/^mo(nth)?s?$/i.test(period)) return `${money} / month`;
  return `${money} / ${period}`;
}

function addFaq(
  items: KnowledgeItem[],
  question: string,
  answer: string,
  source: string,
  href?: string,
) {
  const q = question.trim();
  const a = answer.trim();
  if (!q || !a) return;
  items.push({
    question: q,
    answer: a,
    source,
    href,
    haystack: `${q} ${a}`.toLowerCase(),
  });
}

function addFaqMap(
  items: KnowledgeItem[],
  map: Record<string, Array<{ question: string; answer: string }>>,
  source: string,
  pathPrefix: string,
) {
  for (const [slug, faqs] of Object.entries(map)) {
    for (const faq of faqs) {
      addFaq(items, faq.question, faq.answer, source, `${pathPrefix}${slug}`);
    }
  }
}

async function loadKnowledge(): Promise<KnowledgeItem[]> {
  const items: KnowledgeItem[] = [];
  const [faqs, pricing, settings, services] = await Promise.all([
    getFAQs(),
    getPricing(),
    getSettings(),
    getFilmServices(),
  ]);

  for (const faq of faqs) {
    if (faq.published === false) continue;
    addFaq(items, faq.question, faq.answer, "faq-database", "/faqs");
  }

  addFaq(
    items,
    "Where is Skytech Ghana based?",
    `${settings.siteName} works from ${settings.address}. You can call ${settings.contactPhone} or write to ${settings.contactEmail}.`,
    "settings",
    "/contact",
  );
  addFaq(
    items,
    "What is the Skytech Ghana phone number?",
    `You can call ${settings.contactPhone}.`,
    "settings",
    "/contact",
  );
  addFaq(
    items,
    "What is the Skytech Ghana email?",
    `You can write to ${settings.contactEmail}.`,
    "settings",
    "/contact",
  );

  for (const faq of homeFaqs) {
    addFaq(items, faq.question, faq.answer, "home-faq", "/");
  }

  for (const detail of serviceDetails) {
    addFaq(items, detail.title, detail.lead, "service", `/services/${detail.slug}`);
    for (const faq of detail.faqs) {
      addFaq(items, faq.question, faq.answer, "service-faq", `/services/${detail.slug}`);
    }
  }

  for (const page of SERVICE_PROBLEM_PAGES) {
    addFaq(items, page.problem, page.fixes.join(" "), "problem", page.path);
    addFaq(
      items,
      `How does Skytech Ghana fix this ${page.serviceLabel} problem?`,
      page.fixes[0],
      "problem",
      page.path,
    );
  }

  for (const item of services.services ?? []) {
    if (!item?.kicker) continue;
    addFaq(
      items,
      item.kicker,
      [item.line, item.body].filter(Boolean).join(" "),
      "services",
      item.href || "/#services",
    );
  }

  for (const category of pricing) {
    const lines = category.packages
      .map((pack) => {
        const price = pack.price?.trim();
        if (!price) return null;
        return `${pack.name}: ${formatPrice(price, pack.interval)}`;
      })
      .filter(Boolean);
    if (!lines.length) continue;
    addFaq(
      items,
      `How much does ${category.label || category.category} cost?`,
      `${category.label || category.category} offers: ${lines.join(". ")}. The lines on the offer are the lines on the invoice.`,
      "pricing-database",
      "/pricing",
    );
  }

  addFaqMap(items, QUERY_GUIDE_FAQS, "insight-faq", "/insights/");
  addFaqMap(items, GUIDE_FAQS, "insight-faq", "/insights/");
  addFaqMap(items, CITY_SEARCH_FAQS, "insight-faq", "/insights/");
  addFaqMap(items, WEBSITE_SEARCH_FAQS, "insight-faq", "/insights/");

  return items;
}

const SYNONYMS: Record<string, string[]> = {
  website: ["site", "sites", "websites", "webpage", "web", "online", "homepage"],
  seo: ["google", "ranking", "rank", "search", "maps", "found"],
  crm: ["customer", "customers", "leads", "follow", "pipeline"],
  price: ["cost", "pricing", "charge", "fee", "budget", "much", "pay"],
  contact: ["call", "phone", "whatsapp", "email", "reach", "number"],
  location: ["based", "located", "office", "address", "accra", "where"],
  slow: ["speed", "fast", "load", "loading", "phone", "phones", "mobile"],
  payment: ["payments", "pay", "momo", "checkout", "card"],
  tour: ["virtual", "360", "walkthrough"],
  app: ["android", "ios", "mobileapp"],
};

function addUnique(list: string[], value: string) {
  if (list.indexOf(value) === -1) list.push(value);
}

function expandTokens(queryTokens: string[]) {
  const expanded = queryTokens.slice();
  for (const token of queryTokens) {
    for (const [canon, alts] of Object.entries(SYNONYMS)) {
      if (token === canon || alts.includes(token)) {
        addUnique(expanded, canon);
        for (const alt of alts) addUnique(expanded, alt);
      }
    }
  }
  return expanded;
}

function editDistance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = current;
    }
  }
  return row[b.length];
}

function fuzzyHas(haystackTokens: string[], token: string) {
  if (haystackTokens.indexOf(token) !== -1) return true;
  if (token.length < 5) return false;
  for (let index = 0; index < haystackTokens.length; index += 1) {
    const word = haystackTokens[index];
    if (word.length < 5) continue;
    if (editDistance(token, word) <= 1) return true;
  }
  return false;
}

function detectIntent(query: string) {
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(query)) return "greeting";
  if (/\b(thanks|thank you|thankyou)\b/.test(query)) return "thanks";
  if (/\b(founder|owner|who runs|who owns)\b/.test(query)) return "founder";
  if (/\b(slow|speed|loading|mobile data)\b/.test(query) && /\b(sites?|websites?|web|phones?)\b/.test(query)) {
    return "slow-site";
  }
  if (/\b(pay|payment|payments|checkout|momo)\b/.test(query) && /\b(sites?|websites?|web)\b/.test(query)) {
    return "pay-site";
  }
  if (/\b(where are you|where is|based|located|office|address)\b/.test(query)) return "location";
  if (/\b(phone number|call|whatsapp|email|contact|reach you|your number)\b/.test(query)) return "contact";
  if (/\b(cost|price|pricing|how much|budget|charge)\b/.test(query)) return "price";
  if (/\b(service|services|what do you (do|build|offer)|what can you)\b/.test(query)) return "services";
  if (/\b(how do i start|how to start|enquire|enquiry|take my order)\b/.test(query)) return "start";
  if (/\b(seo|google|rank|ranking)\b/.test(query)) return "seo";
  if (/\b(crm|follow up|follow-up|pipeline)\b/.test(query)) return "crm";
  if (/\b(customer|customers|shop|leads)\b/.test(query)) return "customers";
  if (/\b(websites?|sites?|web)\b/.test(query)) return "website";
  return "general";
}

function findByHref(items: KnowledgeItem[], href: string) {
  return items.find((item) => item.href === href) ?? null;
}

function findQuestion(items: KnowledgeItem[], question: string) {
  const target = question.toLowerCase();
  return items.find((item) => item.question.toLowerCase() === target) ?? null;
}

function shortFixes(answer: string, count = 2) {
  const parts = answer
    .split(/(?<=\.)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.slice(0, count).join(" ");
}

function withHistory(question: string, history: string[]) {
  const query = question.toLowerCase();
  if (!/\b(how much|price|cost|and the|what about|that one)\b/.test(query)) return question;
  if (/\b(website|site|seo|crm|app|tour|google)\b/.test(query)) return question;
  const last = [...history]
    .reverse()
    .find((item) => /\b(website|site|seo|crm|app|tour|google)\b/i.test(item));
  return last ? `${question} ${last}` : question;
}

function scoreItem(query: string, queryTokens: string[], item: KnowledgeItem, intent: string) {
  const question = item.question.toLowerCase();
  const haystackTokens = tokens(item.haystack);
  let score = 0;

  if (question === query) score += 20;
  if (question.includes(query) || query.includes(question)) score += 10;

  for (const token of queryTokens) {
    if (question.includes(token)) score += 4;
    else if (fuzzyHas(haystackTokens, token)) score += 1;
  }

  if (intent === "price" && item.source === "pricing-database") score += 18;
  if (intent === "location" && /based|accra|address/.test(item.haystack)) score += 16;
  if (intent === "contact" && /phone|email|call|whatsapp/.test(item.haystack)) score += 12;
  if (intent === "services" && /build|services|website|seo|crm/.test(item.question.toLowerCase())) score += 10;
  if (intent === "slow-site" && item.source === "problem" && /slow|phone/.test(item.haystack)) score += 20;
  if (intent === "pay-site" && item.source === "problem" && /pay|payment/.test(item.haystack)) score += 20;
  if (intent === "seo" && /seo|google|search/.test(item.haystack)) score += 8;
  if (intent === "crm" && /crm|customer/.test(item.haystack)) score += 8;
  if (intent === "website" && /website|site/.test(item.haystack)) score += 6;
  if (intent === "customers" && item.source !== "problem") score += 4;
  if (intent === "customers" && /virtual tour|360/.test(item.haystack)) score -= 12;
  if (item.source === "faq-database" || item.source === "home-faq") score += 2;
  if (item.source === "problem" && intent !== "slow-site" && intent !== "pay-site" && intent !== "general") {
    score -= 2;
  }

  return score;
}

function conversationalLead(intent: string) {
  if (intent === "website") return "Yes. ";
  if (intent === "seo") return "Yes. ";
  if (intent === "crm") return "Yes. ";
  if (intent === "price") return "";
  if (intent === "slow-site" || intent === "pay-site") return "Yes. ";
  if (intent === "customers") return "";
  return "";
}

function pickBest(items: KnowledgeItem[], query: string, queryTokens: string[], intent: string) {
  let best: KnowledgeItem | null = null;
  let bestScore = 0;
  for (const item of items) {
    const score = scoreItem(query, queryTokens, item, intent);
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return { best, bestScore };
}

export async function answerChatQuestion(
  rawQuestion: string,
  history: string[] = [],
): Promise<ChatKnowledgeHit | null> {
  const question = rawQuestion.trim().replace(/\s+/g, " ");
  if (question.length < 2) return null;

  const resolved = withHistory(question, history);
  const query = resolved.toLowerCase();
  const intent = detectIntent(query);
  const items = await loadKnowledge();

  if (intent === "greeting") {
    return {
      question: "Hello",
      answer:
        "Hello. I can answer from Skytech Ghana's published services, prices, and contact details. Ask about a website, SEO, CRM, or how to start.",
      source: "chat",
    };
  }

  if (intent === "thanks") {
    return {
      question: "Thanks",
      answer: "You're welcome. Ask another question, or choose a service below to start the enquiry.",
      source: "chat",
    };
  }

  if (intent === "founder") {
    return {
      question: "Who is the founder?",
      answer:
        "The site does not publish the founder's name. I can answer about the work, the prices, or how to start.",
      href: "/about",
      source: "chat",
    };
  }

  if (intent === "start") {
    return {
      question: "How do I start?",
      answer:
        "I can take the enquiry here. Choose a service below, or tell me the problem you want fixed.",
      href: "/contact",
      source: "chat",
    };
  }

  if (intent === "location") {
    const location = findQuestion(items, "Where is Skytech Ghana based?");
    if (location) {
      return {
        question: location.question,
        answer: location.answer,
        href: location.href,
        source: location.source,
      };
    }
  }

  if (intent === "contact") {
    const phone = findQuestion(items, "What is the Skytech Ghana phone number?");
    const email = findQuestion(items, "What is the Skytech Ghana email?");
    if (phone && email) {
      return {
        question: "How can I contact Skytech Ghana?",
        answer: `${phone.answer} ${email.answer}`,
        href: "/contact",
        source: "settings",
      };
    }
  }

  if (intent === "services") {
    const services = findQuestion(items, "What does Skytech Ghana build?");
    if (services) {
      return {
        question: services.question,
        answer: `Skytech Ghana builds ${services.answer.charAt(0).toLowerCase()}${services.answer.slice(1)}`,
        href: "/services",
        source: services.source,
      };
    }
  }

  if (intent === "slow-site") {
    const slow = findByHref(items, "/services/website/website-slow-on-phones");
    if (slow) {
      return {
        question: slow.question,
        answer: `Yes. ${shortFixes(slow.answer)}`,
        href: slow.href,
        source: slow.source,
      };
    }
  }

  if (intent === "pay-site") {
    const pay = findByHref(items, "/services/website/website-does-not-take-payments");
    if (pay) {
      return {
        question: pay.question,
        answer: `Yes. ${shortFixes(pay.answer)}`,
        href: pay.href,
        source: pay.source,
      };
    }
  }

  if (intent === "customers") {
    const websiteCustomers = findByHref(items, "/services/website/website-not-bringing-paying-customers");
    const localCustomers = findByHref(items, "/services/seo/local-customers-cannot-find-you");
    if (websiteCustomers) {
      const extra = localCustomers ? ` ${shortFixes(localCustomers.answer, 1)}` : "";
      return {
        question: websiteCustomers.question,
        answer: `Yes. Skytech Ghana can help a shop get more customers. ${shortFixes(websiteCustomers.answer)}${extra}`,
        href: websiteCustomers.href,
        source: websiteCustomers.source,
      };
    }
  }

  const queryTokens = expandTokens(tokens(resolved));
  if (!queryTokens.length && query.length < 8) return null;

  let pool = items;
  if (intent === "price") {
    const priced = items.filter((item) => item.source === "pricing-database");
    if (priced.length) pool = priced;
  } else if (intent === "location") {
    pool = items.filter((item) => item.source === "settings" || item.source === "home-faq");
  } else if (intent === "contact") {
    pool = items.filter((item) => item.source === "settings" || item.source === "home-faq");
  } else if (intent === "services") {
    pool = items.filter((item) => item.source === "home-faq" || item.source === "services");
  } else if (intent === "slow-site" || intent === "pay-site") {
    const problems = items.filter((item) => item.source === "problem");
    if (problems.length) pool = problems;
  }

  const searchItems = pool.length ? pool : items;
  let { best, bestScore } = pickBest(searchItems, query, queryTokens, intent);

  if ((!best || bestScore < 4) && searchItems !== items) {
    ({ best, bestScore } = pickBest(items, query, queryTokens, intent));
  }

  const minimum = queryTokens.length <= 1 ? 4 : 5;
  if (!best || bestScore < minimum) {
    return {
      question,
      answer:
        "I can help with websites, SEO, CRM, prices, and how to start. Ask one of those, or choose a service below.",
      href: "/contact",
      source: "chat",
    };
  }

  const lead = conversationalLead(intent);
  const answer = best.answer.startsWith(lead.trim()) ? best.answer : `${lead}${best.answer}`;

  return {
    question: best.question,
    answer,
    href: best.href,
    source: best.source,
  };
}
