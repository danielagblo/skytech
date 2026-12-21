import type { BlogPost } from "@/app/lib/blog";

type Node = {
  type: string;
  tag?: string;
  text?: string;
  url?: string;
  children?: Node[];
};

type Part = string | { label: string; href: string };

export type ArticleFaq = { question: string; answer: string };

function text(value: string): Node {
  return { type: "text", text: value };
}

function paragraph(value: string): Node {
  return { type: "paragraph", children: [text(value)] };
}

function rich(parts: Part[]): Node {
  return {
    type: "paragraph",
    children: parts.map((part) =>
      typeof part === "string" ? text(part) : { type: "link", url: part.href, children: [text(part.label)] },
    ),
  };
}

function heading(value: string, tag: "h2" | "h3" = "h2"): Node {
  return { type: "heading", tag, children: [text(value)] };
}

function bullets(items: string[]): Node {
  return {
    type: "list",
    tag: "ul",
    children: items.map((item) => ({ type: "listitem", children: [text(item)] })),
  };
}

function faqBlocks(faqs: ArticleFaq[]): Node[] {
  return [
    heading("Questions people ask"),
    ...faqs.flatMap((item) => [heading(item.question, "h3"), paragraph(item.answer)]),
  ];
}

function article(blocks: Node[]) {
  return JSON.stringify({ root: { type: "root", children: blocks } });
}

function wordsIn(node: Node): number {
  if (node.type === "text") return (node.text || "").trim().split(/\s+/).filter(Boolean).length;
  return (node.children || []).reduce((sum, child) => sum + wordsIn(child), 0);
}

function note(
  post: Omit<BlogPost, "content" | "readTimeMinutes" | "author"> & { blocks: Node[] },
): BlogPost {
  const content = article(post.blocks);
  const words = post.blocks.reduce((sum, block) => sum + wordsIn(block), 0);
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    author: "Skytech Ghana",
    coverImage: post.coverImage,
    publishedAt: post.publishedAt,
    readTimeMinutes: Math.max(2, Math.round(words / 200)),
    content,
  };
}

const offers = { label: "the offers", href: "/pricing" };
const website = { label: "website service", href: "/services/website" };
const contact = { label: "contact Skytech Ghana", href: "/contact" };
const ghanaCost = {
  label: "how much it costs to build a website in Ghana",
  href: "/insights/how-much-does-it-cost-to-build-a-website-in-ghana",
};

export const CITY_SEARCH_FAQS: Record<string, ArticleFaq[]> = {
  "website-cost-in-accra": [
    {
      question: "How much does a website cost in Accra?",
      answer:
        "The cost follows the job the page must finish. A page that only needs to be found and contacted is a different offer from a shop that must take payment. The current amounts are on the offers.",
    },
    {
      question: "Can an Accra website take Mobile Money?",
      answer:
        "Yes, when the page is a shop or a booking. Mobile Money, Paystack, and card payment can sit in that checkout, so the customer finishes on the page.",
    },
    {
      question: "What should an Accra website quote include?",
      answer:
        "The pages, the domain in the business name, hosting, search on the page, and who answers after launch. A quote that names only the design leaves the rest for later.",
    },
  ],
  "software-development-cost-in-ghana": [
    {
      question: "How much does a mobile app cost in Ghana?",
      answer:
        "A business app and a larger app with more screens are different offers. The current amounts are on the mobile app offers. A system beyond those offers is priced with the brief.",
    },
    {
      question: "What changes the cost of custom software?",
      answer:
        "The number of people who sign in, the steps each person must finish, and the other systems the software must talk to. Those three decide more than the name of the project.",
    },
    {
      question: "Who owns the software after it is built?",
      answer:
        "Ask for that in writing before a deposit. The business should be able to keep the work, the accounts, and the data.",
    },
  ],
  "web-design-in-kumasi": [
    {
      question: "Can a Kumasi business work with Skytech Ghana?",
      answer:
        "Yes. The brief, the review, and the changes can happen on WhatsApp and a call. The business checks the page before it goes live.",
    },
    {
      question: "Will a Kumasi website show on Google?",
      answer:
        "A page can be built so Google can read it, and the business listing can carry the same name and phone. Search is earned. No one can promise the first result.",
    },
  ],
  "website-cost-in-kumasi": [
    {
      question: "What is the website cost in Kumasi?",
      answer:
        "It is the same kind of choice as anywhere else: a short site, a fuller business site, or a shop that takes payment. The amounts are on the offers, and a larger build is priced with the brief.",
    },
    {
      question: "Are the domain and hosting paid once?",
      answer:
        "They renew so the site stays online. Ask whether the first year is already in the offer, and what the next year costs.",
    },
  ],
  "web-design-in-tema": [
    {
      question: "What should a Tema company website do?",
      answer:
        "It should say what the company does, who it serves, and how a buyer asks for a quote. A logistics or industrial buyer should not have to hunt for the phone number.",
    },
    {
      question: "Can an old company site be redesigned without losing its pages?",
      answer:
        "Yes, if the old addresses are mapped to the new pages. A redesign that drops those addresses throws away the visits the old site already had.",
    },
  ],
  "web-design-in-takoradi": [
    {
      question: "What does a Takoradi business website need?",
      answer:
        "A clear offer, a phone or WhatsApp step, and pages a phone can open. A hotel, a contractor, and a shop do not need the same page.",
    },
    {
      question: "Can the site take a booking or a payment?",
      answer:
        "Yes, when that is the job. A booking or a shop is a larger build than a page that only asks the visitor to call.",
    },
  ],
  "web-design-in-tamale": [
    {
      question: "Who in Tamale needs a website?",
      answer:
        "An NGO, a school, a farm business, a hotel, or a clinic needs a page a stranger can check before they call, visit, or send money.",
    },
    {
      question: "Can a Tamale organisation take donations or payments online?",
      answer:
        "Yes, when the page is built to take them. Mobile Money, Paystack, and card payment can sit on that step.",
    },
  ],
};

export const CITY_SEARCH_NOTES: BlogPost[] = [
  note({
    slug: "website-cost-in-accra",
    title: "How much does a website cost in Accra?",
    excerpt:
      "A website in Accra costs what the page must do. A page that only needs to be found is a different offer from a shop that must take payment. The amounts are on the offers.",
    category: "Website",
    coverImage: "/images/insights/website-cost.jpg",
    publishedAt: "2026-12-21T08:00:00.000Z",
    blocks: [
      paragraph(
        "How much does a website cost in Accra? The price follows the job. A page that tells a customer who you are and how to call is one offer. A page that must take an order, a booking, or a payment is another. The current amounts are on the offers, so the figure you read is the figure the invoice uses.",
      ),
      heading("What the price is paying for"),
      paragraph(
        "A useful quote in Accra names the pages, the domain, the hosting, the search setup, and the care after launch. If those lines are missing, the first figure is only the start of the bill. Skytech Ghana keeps software, hosting, the domain, search on the page, and maintenance on the website offers.",
      ),
      bullets([
        "A basic site, when the business needs a clear page and a way to be contacted.",
        "A standard site, where most businesses start, with more room for pages and care.",
        "An ecommerce or booking site, when the customer must choose and pay, or reserve, on the page.",
      ]),
      heading("What a low quote often leaves out"),
      paragraph(
        "A low figure can leave out the domain, the hosting, or the person who fixes the page after it goes live. Ask whose name the domain is in. Ask where the site is hosted. Ask who answers in month six. Most visits in Accra come from a phone, so a heavy page loses the customer before they read the offer.",
      ),
      heading("Paying on the page"),
      paragraph(
        "A shop or a booking in Accra should let the customer finish. Mobile Money, Paystack, and card payment can sit in that checkout. A page that only says “call us to pay” sends the customer back to a chat, and some of them do not return.",
      ),
      rich([
        "See ",
        offers,
        ", read ",
        ghanaCost,
        ", or look at the ",
        website,
        ". If you already know the step the page should take, ",
        contact,
        ".",
      ]),
      rich([
        "Also: ",
        { label: "website cost in Kumasi", href: "/insights/website-cost-in-kumasi" },
        " and ",
        { label: "software development cost in Ghana", href: "/insights/software-development-cost-in-ghana" },
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["website-cost-in-accra"]),
    ],
  }),
  note({
    slug: "software-development-cost-in-ghana",
    title: "How much does software development cost in Ghana?",
    excerpt:
      "Custom software costs what the system must do on the first day: who signs in, which step they finish, and which other tools it must talk to. App amounts are on the offers. A larger system is priced with the brief.",
    category: "Software",
    coverImage: "/images/insights/dashboard.jpg",
    publishedAt: "2026-12-21T08:10:00.000Z",
    blocks: [
      paragraph(
        "How much does software development cost in Ghana? There is no single figure, because a login for one desk is not the same job as an app for customers, riders, and an office. The cost follows the people who use it and the step each of them must finish.",
      ),
      heading("Start from the step, not the name"),
      paragraph(
        "“We need an app” is not a brief. “A customer books, pays, and sees the status, and the desk sees the same list” is a brief. Once that step is named, the screens, the sign-in, and the records can be counted. Until then, any price is a guess.",
      ),
      heading("What moves the cost"),
      bullets([
        "How many kinds of people sign in, and what each of them is allowed to see.",
        "Whether the customer pays inside the software, or only leaves a request.",
        "Which other tools it must talk to: a payment step, a message, a map, or an old list the office already keeps.",
        "Whether the first release is the smallest useful version, or the full system on day one.",
        "Who watches it after launch, and how changes are asked for.",
      ]),
      heading("An app, or a larger system"),
      paragraph(
        "Skytech Ghana publishes mobile app offers for a business app, a larger app, and a marketplace. Those amounts are on the offers. A portal, a booking system, or a tool that replaces a spreadsheet used by several desks is priced with the brief, because the screens are not known until the step is named.",
      ),
      heading("What to settle before a deposit"),
      paragraph(
        "Write down who owns the work, where the data lives, and what “finished” means. A milestone is easier to check than a promise that the software will be ready. The business should still be able to open its own records if the people change.",
      ),
      rich([
        "See the ",
        { label: "mobile app offers", href: "/pricing" },
        ", or ",
        contact,
        " with the step the software must finish. Related: ",
        { label: "website cost in Accra", href: "/insights/website-cost-in-accra" },
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["software-development-cost-in-ghana"]),
    ],
  }),
  note({
    slug: "web-design-in-kumasi",
    title: "Web design in Kumasi",
    excerpt:
      "A Kumasi business needs a page a phone can open, a clear offer, and a way to message or call. The work can be reviewed from Kumasi before the site goes live.",
    category: "Website",
    coverImage: "/images/insights/design-desk.jpg",
    publishedAt: "2026-12-21T08:20:00.000Z",
    blocks: [
      paragraph(
        "Web design in Kumasi is useful when a customer can open the page, understand the offer, and take the next step without asking a friend for the number. A shop, a school, a clinic, and a hotel do not need the same page. They do need the page to load on a phone.",
      ),
      heading("What the page should do"),
      paragraph(
        "Someone searching for the business should find the name, the place, and the thing for sale. The page should say that in plain words. A WhatsApp button or a phone link should be on the first screen, because many customers in Kumasi will message before they visit.",
      ),
      heading("Working from Kumasi"),
      paragraph(
        "Skytech Ghana is in Accra. A Kumasi business can send the brief, check the pages, and ask for changes on WhatsApp and a call. The review happens on a link, so the owner sees the page before it is public. The domain should be in the business name.",
      ),
      heading("Search, without a promise"),
      paragraph(
        "The page can be written so Google can read the offer, and the business listing can carry the same name and phone. That is how a customer who searches finds the site. It is not a promise of the first result. Search is earned, and the page still has to be worth opening.",
      ),
      rich([
        "Read ",
        { label: "website cost in Kumasi", href: "/insights/website-cost-in-kumasi" },
        ", see ",
        offers,
        ", or ",
        contact,
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["web-design-in-kumasi"]),
    ],
  }),
  note({
    slug: "website-cost-in-kumasi",
    title: "What is the website cost in Kumasi?",
    excerpt:
      "The website cost in Kumasi follows the same choice as elsewhere: a short site, a fuller business site, or a shop that takes payment. The amounts are on the offers.",
    category: "Website",
    coverImage: "/images/insights/laptop-desk.jpg",
    publishedAt: "2026-12-21T08:30:00.000Z",
    blocks: [
      paragraph(
        "What is the website cost in Kumasi? It depends on whether the page only needs to present the business, or whether a customer must pay or book on it. A designer who quotes one figure for every job is not pricing the work. The Skytech Ghana amounts are on the offers.",
      ),
      heading("Three different jobs"),
      bullets([
        "A short site, when the business needs to be found and contacted.",
        "A standard business site, with more pages and the first year of hosting, domain, and care on the offer.",
        "A shop or a booking, when the customer chooses and pays on the page. Mobile Money, Paystack, and card payment can sit in that step.",
      ]),
      heading("What to compare"),
      paragraph(
        "Put two quotes side by side and look for the domain, the hosting, and the year after launch. A lower figure that leaves those out is not the cheaper site. It is a shorter list. Ask for the scope in writing, and do not pay the whole amount before you have seen the pages.",
      ),
      heading("The year after"),
      paragraph(
        "The domain and the hosting renew. If the quote does not say what the next year costs, ask before you agree. A site that goes dark because nobody renewed the domain is more expensive than the difference between two honest quotes.",
      ),
      rich([
        "See ",
        offers,
        ", read ",
        { label: "web design in Kumasi", href: "/insights/web-design-in-kumasi" },
        ", or ",
        ghanaCost,
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["website-cost-in-kumasi"]),
    ],
  }),
  note({
    slug: "web-design-in-tema",
    title: "Web design in Tema",
    excerpt:
      "A Tema company site should say what the business does, who it serves, and how a buyer asks for a quote. The phone number should not be hidden.",
    category: "Website",
    coverImage: "/images/insights/office-studio.jpg",
    publishedAt: "2026-12-21T08:40:00.000Z",
    blocks: [
      paragraph(
        "Web design in Tema is often for a company that sells to other businesses: logistics, clearing, haulage, manufacturing, or a service a procurement officer must check before they call. The page has to be plain enough for that check.",
      ),
      heading("Pages a buyer can use"),
      paragraph(
        "Each main service needs its own page. A buyer looking for warehousing should not have to read a paragraph that also covers customs and transport. The page should say what is included, where the work happens, and how to ask for a quote.",
      ),
      heading("A quote request, not only a contact form"),
      paragraph(
        "A useful form asks for the thing the office needs to answer: what is being moved or made, where it starts, where it ends, and a phone number. A form that only says “message” sends the same vague enquiry the company already gets on WhatsApp.",
      ),
      heading("Trust on the page"),
      paragraph(
        "A company email, a real phone, and a short company note do more than a stock photo of a handshake. If the business has certificates or a profile it already sends to buyers, those can sit on the page as files the buyer can open.",
      ),
      rich([
        "See the ",
        website,
        " and ",
        offers,
        ", or ",
        contact,
        ". Related: ",
        { label: "web design in Takoradi", href: "/insights/web-design-in-takoradi" },
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["web-design-in-tema"]),
    ],
  }),
  note({
    slug: "web-design-in-takoradi",
    title: "Web design in Takoradi",
    excerpt:
      "A Takoradi website should match the business: a contractor needs a clear capability page, a hotel needs a way to book, and a shop needs a way to sell. All three need to work on a phone.",
    category: "Website",
    coverImage: "/images/insights/hotel-room.jpg",
    publishedAt: "2026-12-21T08:50:00.000Z",
    blocks: [
      paragraph(
        "Web design in Takoradi covers more than one kind of business. A contractor bidding for work, a hotel taking a guest, and a shop selling to someone in town do not share a page. Each one needs the visitor to see the offer and take the next step.",
      ),
      heading("Match the page to the work"),
      bullets([
        "A contractor or engineering firm needs what it does, where it works, and a way to request a quote.",
        "A hotel or a rental needs rooms or vehicles, a way to ask or book, and photos that load on a phone.",
        "A shop needs the product, the price, and a checkout. Mobile Money, Paystack, and card payment can sit on that step.",
      ]),
      heading("Speed on a phone"),
      paragraph(
        "A gallery of full-size photos will stall on mobile data. The page should open, show the offer, and leave the call or the booking one tap away. A beautiful page that never finishes loading does not win the enquiry.",
      ),
      heading("After launch"),
      paragraph(
        "The business still needs the domain, the hosting, and someone who can change a price or a photo. Skytech Ghana keeps that care with the people who built the page. The amounts for a new site are on the offers.",
      ),
      rich([
        "See ",
        offers,
        ", or read ",
        { label: "web design in Tema", href: "/insights/web-design-in-tema" },
        ". ",
        contact,
        " if the next step is a call or a booking.",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["web-design-in-takoradi"]),
    ],
  }),
  note({
    slug: "web-design-in-tamale",
    title: "Web design in Tamale",
    excerpt:
      "An organisation in Tamale needs a page a stranger can check before they call, visit, or send money. The page should say what the work is and how to reach the people who do it.",
    category: "Website",
    coverImage: "/images/insights/team-work.jpg",
    publishedAt: "2026-12-21T09:00:00.000Z",
    blocks: [
      paragraph(
        "Web design in Tamale is for the moment a stranger checks the organisation before they trust it. An NGO, a school, a farm business, a hotel, and a clinic all face that check. The page should answer it without a long phone call.",
      ),
      heading("What each kind of page must show"),
      bullets([
        "An NGO or a foundation: what the work is, where it happens, and how someone can support it.",
        "A farm or an exporter: what is for sale, in what quantity, and how a buyer starts.",
        "A hotel or an event centre: the rooms or the hall, and a WhatsApp or booking step.",
        "A school: how to apply, what to bring, and who answers a question.",
      ]),
      heading("A page that can be found"),
      paragraph(
        "The name, the town, and the offer should be written on the page, not only in a logo. The business listing should carry the same phone. That is how a person who searches can open the right organisation. It is not a promise that the page will sit first on Google.",
      ),
      heading("Money on the page"),
      paragraph(
        "If the organisation takes a donation, a fee, or a payment, that step can live on the page. Mobile Money, Paystack, and card payment can sit there, so a supporter in Ghana or abroad does not have to arrange a separate transfer.",
      ),
      rich([
        "See ",
        offers,
        " and the ",
        website,
        ". ",
        contact,
        " with the step the page should take. Related: ",
        { label: "website cost in Accra", href: "/insights/website-cost-in-accra" },
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["web-design-in-tamale"]),
    ],
  }),
];
