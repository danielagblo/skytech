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

function scoreItem(query: string, queryTokens: string[], item: KnowledgeItem) {
  const question = item.question.toLowerCase();
  const haystackTokens = new Set(tokens(item.haystack));
  let score = 0;

  if (question === query) score += 20;
  if (question.includes(query) || query.includes(question)) score += 10;

  for (const token of queryTokens) {
    if (question.includes(token)) score += 4;
    else if (haystackTokens.has(token)) score += 1;
  }

  if (/\b(cost|price|pricing|how much|budget)\b/.test(query) && item.source === "pricing-database") {
    score += 18;
  }
  if (item.source === "faq-database") score += 2;

  return score;
}

export async function answerChatQuestion(rawQuestion: string): Promise<ChatKnowledgeHit | null> {
  const question = rawQuestion.trim().replace(/\s+/g, " ");
  if (question.length < 3) return null;

  const query = question.toLowerCase();
  const queryTokens = tokens(question);
  if (!queryTokens.length && query.length < 8) return null;

  const items = await loadKnowledge();
  const costQuery = /\b(cost|price|pricing|how much|budget)\b/.test(query);
  const pool = costQuery
    ? items.filter((item) => item.source === "pricing-database")
    : items;
  const searchItems = pool.length ? pool : items;
  let best: KnowledgeItem | null = null;
  let bestScore = 0;

  for (const item of searchItems) {
    const score = scoreItem(query, queryTokens, item);
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }

  if (costQuery && (!best || bestScore < 4)) {
    best = null;
    bestScore = 0;
    for (const item of items) {
      const score = scoreItem(query, queryTokens, item);
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    }
  }

  const minimum = queryTokens.length <= 1 ? 4 : 5;
  if (!best || bestScore < minimum) return null;

  return {
    question: best.question,
    answer: best.answer,
    href: best.href,
    source: best.source,
  };
}
