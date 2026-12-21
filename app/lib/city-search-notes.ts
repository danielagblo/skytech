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

const offers = { label: "pricing page", href: "/pricing" };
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
        "The price depends on what the website must do. A simple site that presents the business and collects enquiries costs less than a shop or booking site that takes payment. Current prices are on the pricing page.",
    },
    {
      question: "Can an Accra website take Mobile Money?",
      answer:
        "Yes, if the website is built as a shop or a booking site. Mobile Money, Paystack, and card payments can be added to checkout so the customer can finish the purchase on the site.",
    },
    {
      question: "What should an Accra website quote include?",
      answer:
        "The quote should list the pages, a domain in the business name, hosting, basic search setup, and who will support the site after launch. A quote that mentions only the design leaves those costs for later.",
    },
  ],
  "software-development-cost-in-ghana": [
    {
      question: "How much does a mobile app cost in Ghana?",
      answer:
        "A standard business app and a larger app with more screens are different packages. Current mobile app prices are on the pricing page. A system outside those packages is quoted after the requirements are written down.",
    },
    {
      question: "What changes the cost of custom software?",
      answer:
        "The main factors are how many types of users sign in, what each user must be able to do, and which other systems the software must connect to. Those details matter more than the project name.",
    },
    {
      question: "Who owns the software after it is built?",
      answer:
        "Ask for ownership in writing before you pay a deposit. The business should keep the software, the accounts, and the data.",
    },
  ],
  "web-design-in-kumasi": [
    {
      question: "Can a Kumasi business work with Skytech Ghana?",
      answer:
        "Yes. The requirements, reviews, and changes can be handled on WhatsApp and phone calls. You can check the website before it goes live.",
    },
    {
      question: "Will a Kumasi website show on Google?",
      answer:
        "The website can be built so Google can read it, and the business listing can show the same name and phone number. Search ranking is earned over time. No company can honestly promise the first result.",
    },
  ],
  "website-cost-in-kumasi": [
    {
      question: "What is the website cost in Kumasi?",
      answer:
        "The cost depends on the type of site: a short website, a fuller business website, or a shop that takes payment. Current prices are on the pricing page. A larger custom build is quoted after the requirements are clear.",
    },
    {
      question: "Are the domain and hosting paid once?",
      answer:
        "No. Domain names and hosting renew so the website stays online. Ask whether the first year is included, and what the following year will cost.",
    },
  ],
  "web-design-in-tema": [
    {
      question: "What should a Tema company website do?",
      answer:
        "It should explain what the company does, who it serves, and how a buyer can request a quote. A logistics or industrial buyer should be able to find the phone number quickly.",
    },
    {
      question: "Can an old company site be redesigned without losing its pages?",
      answer:
        "Yes, if the old page addresses are redirected to the new pages. If those addresses are dropped, the website can lose visits it already receives.",
    },
  ],
  "web-design-in-takoradi": [
    {
      question: "What does a Takoradi business website need?",
      answer:
        "It needs a clear description of the service, a phone or WhatsApp contact, and pages that work on a phone. A hotel, a contractor, and a shop need different pages.",
    },
    {
      question: "Can the site take a booking or a payment?",
      answer:
        "Yes, if that is what the business needs. A booking site or an online shop is a larger project than a website that only asks visitors to call.",
    },
  ],
  "web-design-in-tamale": [
    {
      question: "Who in Tamale needs a website?",
      answer:
        "An NGO, a school, a farm business, a hotel, or a clinic needs a website that a new visitor can check before they call, visit, or send money.",
    },
    {
      question: "Can a Tamale organisation take donations or payments online?",
      answer:
        "Yes, if the website is built to accept them. Mobile Money, Paystack, and card payments can be added for that purpose.",
    },
  ],
};

export const CITY_SEARCH_NOTES: BlogPost[] = [
  note({
    slug: "website-cost-in-accra",
    title: "How much does a website cost in Accra?",
    excerpt:
      "The cost of a website in Accra depends on what the site must do. A simple business site and an online shop are different packages. Current prices are on the pricing page.",
    category: "Website",
    coverImage: "/images/insights/website-cost.jpg",
    publishedAt: "2026-12-21T08:00:00.000Z",
    blocks: [
      paragraph(
        "How much does a website cost in Accra? The price depends on the work the website has to do. A site that introduces the business and shows how to call is one package. A site that takes an order, a booking, or a payment is another. Current prices are on the pricing page, so the amount you see there is the amount used on the invoice.",
      ),
      heading("What the price is paying for"),
      paragraph(
        "A clear website quote should list the pages, the domain name, hosting, search setup, and support after launch. If those items are missing, the first price is only part of the total cost. Skytech Ghana website packages include the software, hosting, domain, basic search setup, and maintenance.",
      ),
      bullets([
        "A basic website, for a business that needs a clear page and a way for customers to make contact.",
        "A standard website, which is where most businesses start, with more pages and support.",
        "An ecommerce or booking website, for customers who need to choose and pay, or reserve, on the site.",
      ]),
      heading("What a low quote often leaves out"),
      paragraph(
        "A low price can leave out the domain, the hosting, or support after the site goes live. Ask whose name the domain will be registered in. Ask where the site will be hosted. Ask who will help if something needs changing six months later. Many visitors open websites on a phone, so a slow or heavy page can lose the customer before they read the details.",
      ),
      heading("Paying on the page"),
      paragraph(
        "A shop or booking website should let the customer complete the purchase or reservation online. Mobile Money, Paystack, and card payments can be added to checkout. If the page only says “call us to pay,” some customers will not come back to finish.",
      ),
      rich([
        "See the ",
        offers,
        ", read ",
        ghanaCost,
        ", or look at the ",
        website,
        ". If you already know what the website should help a customer do, ",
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
      "Custom software is priced by what the system must do: who signs in, what each person needs to complete, and which other tools it must connect to. App prices are on the pricing page. A larger system is quoted after the requirements are clear.",
    category: "Software",
    coverImage: "/images/insights/dashboard.jpg",
    publishedAt: "2026-12-21T08:10:00.000Z",
    blocks: [
      paragraph(
        "How much does software development cost in Ghana? There is no single price, because a login for one office is not the same project as an app used by customers, riders, and staff. The cost depends on who will use the system and what each person needs to do in it.",
      ),
      heading("Start from the step, not the name"),
      paragraph(
        "“We need an app” is not enough information to price the work. A clearer request is: “A customer books, pays, and sees the status, and our team sees the same record.” Once that process is written down, the screens, logins, and records can be counted. Before that, any price is only a guess.",
      ),
      heading("What moves the cost"),
      bullets([
        "How many types of users sign in, and what each of them is allowed to see.",
        "Whether the customer pays inside the software, or only sends a request.",
        "Which other tools it must connect to, such as payments, messages, maps, or an existing office list.",
        "Whether the first version is the smallest useful system, or the full system on day one.",
        "Who will support it after launch, and how later changes will be requested.",
      ]),
      heading("An app, or a larger system"),
      paragraph(
        "Skytech Ghana publishes mobile app packages for a business app, a larger app, and a marketplace. Those prices are on the pricing page. A portal, a booking system, or software that replaces a spreadsheet used by several teams is quoted after the requirements are clear, because the screens cannot be counted until the process is known.",
      ),
      heading("What to settle before a deposit"),
      paragraph(
        "Write down who owns the software, where the data is stored, and what “finished” means. A completed stage is easier to check than a general promise that the software will be ready. The business should still be able to open its own records if staff change.",
      ),
      rich([
        "See the ",
        { label: "mobile app packages", href: "/pricing" },
        ", or ",
        contact,
        " and describe what the software must help people do. Related: ",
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
      "A Kumasi business needs a website that works on a phone, explains the service clearly, and makes it easy to message or call. The pages can be reviewed from Kumasi before the site goes live.",
    category: "Website",
    coverImage: "/images/insights/design-desk.jpg",
    publishedAt: "2026-12-21T08:20:00.000Z",
    blocks: [
      paragraph(
        "Web design in Kumasi is useful when a customer can open the website, understand what the business offers, and contact the business without asking someone else for the number. A shop, a school, a clinic, and a hotel do not need the same pages. They all need a site that loads on a phone.",
      ),
      heading("What the page should do"),
      paragraph(
        "Someone searching for the business should find the name, the location, and what is being offered. The page should say that in plain language. A WhatsApp button or phone link should appear near the top, because many customers will message before they visit.",
      ),
      heading("Working from Kumasi"),
      paragraph(
        "Skytech Ghana is based in Accra. A business in Kumasi can send the requirements, review the pages, and request changes on WhatsApp and by phone. The review is done through a private link, so the owner can see the website before it is public. The domain should be registered in the business name.",
      ),
      heading("Search, without a promise"),
      paragraph(
        "The pages can be written so Google can understand the business, and the Google listing can show the same name and phone number. That helps a searching customer find the site. It is not a promise of the first result. Search ranking takes time, and the page still has to be useful when someone opens it.",
      ),
      rich([
        "Read ",
        { label: "website cost in Kumasi", href: "/insights/website-cost-in-kumasi" },
        ", see the ",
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
      "Website cost in Kumasi depends on the type of site: a short website, a fuller business website, or a shop that takes payment. Current prices are on the pricing page.",
    category: "Website",
    coverImage: "/images/insights/laptop-desk.jpg",
    publishedAt: "2026-12-21T08:30:00.000Z",
    blocks: [
      paragraph(
        "What is the website cost in Kumasi? It depends on whether the site only needs to present the business, or whether a customer must pay or book on it. One price for every kind of website does not reflect the work involved. Skytech Ghana prices are on the pricing page.",
      ),
      heading("Three different jobs"),
      bullets([
        "A short website, when the business needs to be found and contacted.",
        "A standard business website, with more pages and the first year of hosting, domain, and support included.",
        "A shop or booking website, when the customer chooses and pays on the site. Mobile Money, Paystack, and card payments can be added.",
      ]),
      heading("What to compare"),
      paragraph(
        "Compare two quotes and check whether each one includes the domain, hosting, and support after launch. A lower price that leaves those items out is not necessarily cheaper. It is a shorter list. Ask for the scope in writing, and do not pay the full amount before you have seen the pages.",
      ),
      heading("The year after"),
      paragraph(
        "The domain and hosting renew each year. If the quote does not say what the next year costs, ask before you agree. A website that goes offline because the domain was not renewed can cost more than the difference between two complete quotes.",
      ),
      rich([
        "See the ",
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
      "A company website in Tema should explain what the business does, who it serves, and how a buyer can request a quote. The phone number should be easy to find.",
    category: "Website",
    coverImage: "/images/insights/office-studio.jpg",
    publishedAt: "2026-12-21T08:40:00.000Z",
    blocks: [
      paragraph(
        "Many Tema companies sell to other businesses, including logistics, clearing, haulage, manufacturing, and services that a buyer checks before calling. The website should be clear enough for that check.",
      ),
      heading("Pages a buyer can use"),
      paragraph(
        "Each main service should have its own page. A buyer looking for warehousing should not have to read one paragraph that also covers customs and transport. The page should say what is included, where the work happens, and how to request a quote.",
      ),
      heading("A quote request, not only a contact form"),
      paragraph(
        "A useful form asks for the details the office needs in order to reply: what is being moved or made, where it starts, where it ends, and a phone number. A form that only says “message” often produces the same vague enquiry the company already receives on WhatsApp.",
      ),
      heading("Trust on the page"),
      paragraph(
        "A company email address, a working phone number, and a short company description are more useful than a generic photo. If the business already sends certificates or a company profile to buyers, those files can be placed on the website for download.",
      ),
      rich([
        "See the ",
        website,
        " and the ",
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
      "A Takoradi website should match the business. A contractor needs a clear services page, a hotel needs a way to book, and a shop needs a way to sell. All three need to work on a phone.",
    category: "Website",
    coverImage: "/images/insights/hotel-room.jpg",
    publishedAt: "2026-12-21T08:50:00.000Z",
    blocks: [
      paragraph(
        "Businesses in Takoradi do not all need the same website. A contractor bidding for work, a hotel receiving guests, and a shop selling locally need different pages. Each site should show what is offered and make the next action easy.",
      ),
      heading("Match the page to the work"),
      bullets([
        "A contractor or engineering firm needs a page that explains the work, the locations served, and how to request a quote.",
        "A hotel or rental business needs rooms or vehicles, a way to enquire or book, and photos that load on a phone.",
        "A shop needs the product, the price, and checkout. Mobile Money, Paystack, and card payments can be added.",
      ]),
      heading("Speed on a phone"),
      paragraph(
        "Large photo files can make a page slow on mobile data. The website should open quickly, show what is offered, and keep the call or booking button easy to reach. A good-looking page that does not finish loading will lose the enquiry.",
      ),
      heading("After launch"),
      paragraph(
        "After launch, the business still needs the domain, hosting, and someone who can change a price or a photo. Skytech Ghana continues that support with the people who built the site. Current website prices are on the pricing page.",
      ),
      rich([
        "See the ",
        offers,
        ", or read ",
        { label: "web design in Tema", href: "/insights/web-design-in-tema" },
        ". ",
        contact,
        " if you want the website to take calls or bookings.",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["web-design-in-takoradi"]),
    ],
  }),
  note({
    slug: "web-design-in-tamale",
    title: "Web design in Tamale",
    excerpt:
      "An organisation in Tamale needs a website that a new visitor can check before they call, visit, or send money. The site should explain the work and how to reach the people who do it.",
    category: "Website",
    coverImage: "/images/insights/team-work.jpg",
    publishedAt: "2026-12-21T09:00:00.000Z",
    blocks: [
      paragraph(
        "People often check an organisation online before they trust it. An NGO, a school, a farm business, a hotel, and a clinic in Tamale all face that check. The website should answer the main questions without requiring a long phone call.",
      ),
      heading("What each kind of page must show"),
      bullets([
        "An NGO or foundation should explain the work, where it happens, and how someone can support it.",
        "A farm or exporter should say what is for sale, in what quantity, and how a buyer can start.",
        "A hotel or event centre should show the rooms or the hall, and a WhatsApp or booking option.",
        "A school should explain how to apply, what to bring, and who answers questions.",
      ]),
      heading("A page that can be found"),
      paragraph(
        "The organisation name, town, and services should be written on the page, not only in a logo. The Google listing should show the same phone number. That helps a searching visitor open the correct organisation. It is not a promise that the page will appear first on Google.",
      ),
      heading("Money on the page"),
      paragraph(
        "If the organisation accepts a donation, a fee, or a payment, that can be done on the website. Mobile Money, Paystack, and card payments can be added, so a supporter does not have to arrange a separate transfer.",
      ),
      rich([
        "See the ",
        offers,
        " and the ",
        website,
        ". ",
        contact,
        " and say what you want a visitor to do on the site. Related: ",
        { label: "website cost in Accra", href: "/insights/website-cost-in-accra" },
        ".",
      ]),
      ...faqBlocks(CITY_SEARCH_FAQS["web-design-in-tamale"]),
    ],
  }),
];
