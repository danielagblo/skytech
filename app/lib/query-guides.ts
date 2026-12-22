import type { BlogPost } from "@/app/lib/blog";

type Node = {
  type: string;
  tag?: string;
  text?: string;
  url?: string;
  children?: Node[];
};

type Part = string | { label: string; href: string };

export type QueryGuideFaq = { question: string; answer: string };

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

function faqBlocks(faqs: QueryGuideFaq[]): Node[] {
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

const website = { label: "website service", href: "/services/website" };
const offers = { label: "pricing page", href: "/pricing" };
const contact = { label: "contact Skytech Ghana", href: "/contact" };
const seo = { label: "SEO service", href: "/services/seo" };
const tour = { label: "virtual tour service", href: "/services/virtual-tour" };
const app = { label: "mobile app service", href: "/services/mobile-app" };

function regionFaqs(place: string): QueryGuideFaq[] {
  return [
    {
      question: `Can Skytech Ghana build a website for a business in ${place}?`,
      answer: `Yes. Skytech Ghana is based in Accra. A business in ${place} can send the requirements, review the pages, and request changes by phone and WhatsApp before the site goes live.`,
    },
    {
      question: `What should a website in ${place} include?`,
      answer:
        "The site should say what the business offers, work on a phone, and make it easy to call or message. A shop or booking site also needs a way for the customer to finish that step.",
    },
  ];
}

function regionNote(slug: string, title: string, place: string, coverImage: string, publishedAt: string): BlogPost {
  const faqs = regionFaqs(place);
  return note({
    slug,
    title,
    excerpt: `Website development in ${place} should give a customer a clear page, a phone layout, and a way to call or message. Skytech Ghana builds the site from Accra and reviews it with the business before launch.`,
    category: "Website",
    coverImage,
    publishedAt,
    blocks: [
      paragraph(
        `${title} is useful when a customer can open the website, understand the service, and contact the business without asking someone else for the number. A shop, a school, a clinic, and a hotel do not need the same pages. They all need a site that loads on a phone.`,
      ),
      heading("What the page should do"),
      paragraph(
        `A person searching for a business in ${place} should find the name, the area served, and what is being offered. The page should say that in plain language. A WhatsApp button or phone link should appear near the top, because many customers will message before they visit.`,
      ),
      heading("Working with a business outside Accra"),
      paragraph(
        `Skytech Ghana is based in Accra. A business in ${place} can send the requirements, review the pages, and request changes on WhatsApp and by phone. The review is done through a private link, so the owner can see the website before it is public. The domain should be registered in the business name.`,
      ),
      heading("Search, without a promise"),
      paragraph(
        "The pages can be written so Google can understand the business, and the Google listing can show the same name and phone number. That helps a searching customer find the site. It is not a promise of the first result. Search ranking takes time, and the page still has to be useful when someone opens it.",
      ),
      heading("What to send before the website is built"),
      bullets([
        "The business name and the services.",
        "The towns or areas the business serves.",
        "The phone and WhatsApp number customers should use.",
        "Photos the business has the right to use.",
        "Whether the customer should call, enquire, book, or pay.",
      ]),
      rich(["See the ", website, ", check current packages on the ", offers, ", or ", contact, "."]),
      ...faqBlocks(faqs),
    ],
  });
}

export const QUERY_GUIDE_FAQS: Record<string, QueryGuideFaq[]> = {
  "i-want-to-create-a-website": [
    {
      question: "What do I need before I create a website?",
      answer:
        "You need the business name, what the visitor should be able to do, the pages you want, and the phone or email that should receive enquiries. A domain and hosting are needed before customers can open the site.",
    },
    {
      question: "Should I create the website myself?",
      answer:
        "You can, if the site is small and someone will keep it updated. Have it built if you want the pages, hosting, the domain, and support handled together.",
    },
  ],
  "how-to-create-a-website": [
    {
      question: "How do I create a website?",
      answer:
        "Decide what the visitor should do, list the pages, choose a domain, write the pages in plain language, make the layout work on a phone, then publish and keep the site current.",
    },
  ],
  "how-to-create-a-website-for-my-business": [
    {
      question: "How do I create a website for my business?",
      answer:
        "Start with the action a customer should take: call, enquire, book, or pay. Then plan the pages around that action, put the domain in the business name, and keep the contact details current after launch.",
    },
    {
      question: "How do I create a business website?",
      answer:
        "A business website needs a clear offer, a phone layout, and a next step. Extra pages help only when they answer a real customer question.",
    },
  ],
  "create-a-website-with-ai": [
    {
      question: "Can AI create a website for my business?",
      answer:
        "AI can draft pages and suggest a layout. A person still needs to check the facts, the contact details, the phone layout, and whether the site can take an enquiry, a booking, or a payment.",
    },
  ],
  "how-to-create-a-website-for-free": [
    {
      question: "Can I create a website for free?",
      answer:
        "Some builders let you publish a basic page at no starting fee. A custom domain, a business email, and a site that can take a booking or a payment usually cost money. Read what the free plan leaves out before you rely on it.",
    },
    {
      question: "How do I create a website for business for free?",
      answer:
        "A free builder can introduce a small business. Check whether the free plan shows the builder’s ads, limits the pages, or blocks a custom domain. Those limits matter once customers start using the site.",
    },
  ],
  "how-to-grow-my-business": [
    {
      question: "How do I grow my business?",
      answer:
        "Make the offer easy to understand, make it easy to enquire or buy, follow up every serious enquiry, and keep the customers who already paid. Growth comes from those steps done consistently.",
    },
  ],
  "seo-services-pricing": [
    {
      question: "How is SEO services pricing decided?",
      answer:
        "SEO pricing depends on the work included and how long the plan runs. A useful quote names the pages, the listing work, the reports, and the period. Current Skytech Ghana SEO prices are on the pricing page.",
    },
  ],
  "seo-checker": [
    {
      question: "What does an SEO checker look at?",
      answer:
        "A useful check looks at whether Google can open the page, whether the title and headings say what the page is about, whether the site works on a phone, and whether the important pages are linked.",
    },
  ],
  "what-is-web-design": [
    {
      question: "What is web design?",
      answer:
        "Web design is the planning of how a website looks and how a visitor moves through it. It covers layout, type, colour, and the path to the next action, such as call, enquire, book, or pay.",
    },
  ],
  "mobile-app-development-cost": [
    {
      question: "What affects mobile app development cost?",
      answer:
        "The cost changes with the number of screens, whether the app is for Android, iOS, or both, and whether it must take payment, send alerts, or connect to another system. Current package prices are on the pricing page.",
    },
  ],
  "how-much-does-it-cost-to-create-a-website": [
    {
      question: "How much does it cost to create a website?",
      answer:
        "The cost depends on the pages and on whether the site must take a booking or a payment. Website design cost is only one part. Hosting, the domain, and support also matter. Current Skytech Ghana prices are on the pricing page.",
    },
    {
      question: "How much to build a website?",
      answer:
        "Ask what the quote includes. A low figure that leaves out the domain, hosting, or support is not the full cost. Use the pricing page for the current package amounts.",
    },
  ],
  "360-virtual-tour": [
    {
      question: "What is a 360 virtual tour?",
      answer:
        "A 360 virtual tour lets a visitor look around a space from one point, as if standing in the room. A fuller tour can also let them move from one space to the next.",
    },
  ],
  "virtual-tour": [
    {
      question: "What is a virtual tour?",
      answer:
        "A virtual tour lets a guest look through a room, a property, or a venue online before they call or book. It is used for hotels, apartments, event centres, and property listings.",
    },
  ],
  "inventory-management-software": [
    {
      question: "What is inventory management software?",
      answer:
        "Inventory management software records what stock is on hand, what has been sold, and what needs to be ordered. It is useful when a notebook or a spreadsheet no longer matches the shelf.",
    },
  ],
  "pos-system": [
    {
      question: "What is a POS system?",
      answer:
        "A POS system records a sale at the counter. It can keep the product, the price, the payment, and the stock change in one place.",
    },
  ],
  "website-hosting-cost": [
    {
      question: "How much does it cost to host a website?",
      answer:
        "Hosting cost depends on the type of site and what support is included. Skytech Ghana website packages include hosting for the first year. Current amounts are on the pricing page.",
    },
    {
      question: "What is the cost of hosting a website?",
      answer:
        "Ask whether the hosting includes a secure connection, backups, and someone who answers when the site is down. A cheap host that leaves those out can cost more later.",
    },
  ],
  "website-development-in-upper-east-region": regionFaqs("the Upper East Region"),
  "website-development-in-northern-region": regionFaqs("the Northern Region"),
  "website-development-in-central-region": regionFaqs("the Central Region"),
  "website-development-in-greater-accra-ghana": regionFaqs("Greater Accra"),
};

export { QUERY_GUIDE_LINKS } from "./query-guide-links";

export const QUERY_GUIDES: BlogPost[] = [
  note({
    slug: "i-want-to-create-a-website",
    title: "I want to create a website",
    excerpt:
      "If you want to create a website, start with what a visitor should be able to do, then decide the pages, the domain, and who will keep the site online.",
    category: "Website",
    coverImage: "/images/insights/wireframe.jpg",
    publishedAt: "2026-12-22T18:00:00.000Z",
    blocks: [
      paragraph(
        "I want to create a website is a clear starting point. The useful next question is what the visitor should be able to do on that website: read about the business, send an enquiry, book, or pay. That answer decides the pages and whether a simple site is enough.",
      ),
      heading("Decide the job of the website"),
      bullets([
        "Introduce the business and show how to call.",
        "Collect an enquiry or a WhatsApp message.",
        "Take a booking or a payment.",
      ]),
      heading("What you need before the site can go live"),
      paragraph(
        "You need a domain name, hosting so the pages stay online, and pages that work on a phone. You also need the business facts: the services, the area you serve, and the contact that should receive messages.",
      ),
      heading("Create it yourself, or have it built"),
      paragraph(
        "A website builder can work for a small first site if someone will maintain it. A built website is useful when you want the pages, the domain, hosting, and support handled together. Current Skytech Ghana packages are on the pricing page.",
      ),
      heading("A simple order of work"),
      bullets([
        "Write the purpose in one sentence.",
        "List the pages the visitor needs.",
        "Choose the domain and the hosting.",
        "Write the pages and add the contact step.",
        "Test the site on a phone, then publish it.",
      ]),
      heading("What can wait"),
      paragraph(
        "A first website does not need every idea at once. Extra pages, a shop, or a blog can come later if the first site already explains the offer and takes the enquiry. Start with the page a customer needs today.",
      ),
      rich([
        "Read ",
        { label: "how to create a website", href: "/insights/how-to-create-a-website" },
        ", see the ",
        website,
        ", or ",
        contact,
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["i-want-to-create-a-website"]),
    ],
  }),
  note({
    slug: "how-to-create-a-website",
    title: "How to create a website",
    excerpt:
      "How to create a website starts with the purpose of the site, then the pages, the domain, hosting, a phone layout, and the work of keeping the site current.",
    category: "Website",
    coverImage: "/images/insights/laptop-desk.jpg",
    publishedAt: "2026-12-22T18:05:00.000Z",
    blocks: [
      paragraph(
        "How to create a website is a practical sequence. Decide the purpose, list the pages, put the site on a domain, write the pages in plain language, check the phone layout, then publish and keep the details current.",
      ),
      heading("Steps to create a website"),
      bullets([
        "Write what the visitor should do.",
        "List the pages: home, services, about, contact, and any shop or booking page.",
        "Choose a domain and decide who will host the site.",
        "Write each page so a customer can understand the offer.",
        "Make the layout work on a phone.",
        "Add the form, booking, or payment, and test it.",
        "Publish, then update the site when the business changes.",
      ]),
      heading("Create and build mean the same job"),
      paragraph(
        "People search for how to create a website and how to build a website. Both mean getting a working site online. The steps stay the same: purpose, pages, domain, hosting, and support after launch.",
      ),
      heading("What to write on the pages"),
      paragraph(
        "Write for the customer, not for the company. Say what is offered, who it is for, where the business works, and what the customer should do next. Use the words a customer would type into Google. A page that only uses internal names is harder to find and harder to understand.",
      ),
      heading("Check the website before you share it"),
      bullets([
        "Open it on a phone and try to call or send the form.",
        "Check that the business name, phone, and area are easy to find.",
        "Check that photos load and that the page does not wait too long.",
        "Ask someone who does not know the business to find the next step.",
      ]),
      rich([
        "Also read ",
        { label: "how to build a website", href: "/insights/how-to-build-a-website" },
        " and ",
        { label: "how to create a website for my business", href: "/insights/how-to-create-a-website-for-my-business" },
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["how-to-create-a-website"]),
    ],
  }),
  note({
    slug: "how-to-create-a-website-for-my-business",
    title: "How to create a website for my business",
    excerpt:
      "How to create a website for my business starts with the customer’s next step. The pages, the domain, and the contact details should all support that step.",
    category: "Website",
    coverImage: "/images/insights/design-desk.jpg",
    publishedAt: "2026-12-22T18:10:00.000Z",
    blocks: [
      paragraph(
        "How to create a website for my business, and how to create a business website, start with the same question: what should a customer be able to do after opening the page? A business website that cannot take that step is only a brochure.",
      ),
      heading("Plan the business website"),
      bullets([
        "Say what the business offers, in words a customer would type.",
        "Show the area you serve and how to call or message.",
        "Add only the pages a customer needs to decide.",
        "Put the domain in the business name.",
        "Test the site on a phone before it goes live.",
      ]),
      heading("Pages a business website usually needs"),
      bullets([
        "A home page that says what the business does and how to make contact.",
        "A page for each main service, written in the words a customer would use.",
        "An about page that says who the customer is dealing with.",
        "A contact page with the phone, WhatsApp, and email that someone actually answers.",
        "A shop or booking page only if the customer must choose and pay, or reserve, online.",
      ]),
      heading("What to prepare before the build"),
      paragraph(
        "Prepare the business name, the services, the areas you serve, photos you have the right to use, and the number that should receive enquiries. A website waits when those facts are still undecided. The domain should be registered in the business name, so the business can keep the address if the builder changes.",
      ),
      heading("What a business website is not"),
      paragraph(
        "A social media page can introduce the business. The website is the address the business controls. Use both if you already have an audience on social media, and send that audience to the page that can take the enquiry.",
      ),
      heading("After the business website is live"),
      paragraph(
        "Someone has to renew the domain and the hosting, update the pages, and answer when a price or a photo changes. A business website that is left alone slowly stops matching the business. Search work also continues after launch. Publishing the site does not put it at the top of Google.",
      ),
      rich(["See the ", website, ", check the ", offers, ", or ", contact, "."]),
      ...faqBlocks(QUERY_GUIDE_FAQS["how-to-create-a-website-for-my-business"]),
    ],
  }),
  note({
    slug: "create-a-website-with-ai",
    title: "Create a website with AI",
    excerpt:
      "You can create a website with AI as a first draft. A person still needs to check the facts, the phone layout, and whether a customer can enquire, book, or pay.",
    category: "Website",
    coverImage: "/images/insights/laptop-code.jpg",
    publishedAt: "2026-12-22T18:15:00.000Z",
    blocks: [
      paragraph(
        "Create a website with AI usually means using a tool that drafts pages, text, or a layout from a short description. That can save time on a first version. It does not replace the business facts, the domain, hosting, or a check that the site works for a real customer.",
      ),
      heading("What AI can help with"),
      bullets([
        "A first draft of page text.",
        "A suggested list of pages.",
        "A simple layout to react to.",
      ]),
      heading("What still needs a person"),
      bullets([
        "The real services, prices, and contact details.",
        "Photos the business has the right to use.",
        "A phone layout that is easy to tap.",
        "A form, booking, or payment that actually works.",
        "Search titles and headings that match what customers type.",
      ]),
      heading("When a drafted site is not enough"),
      paragraph(
        "If the business needs a shop, a booking, or support after launch, the draft is only the start. Someone still has to own the domain, keep the site online, and answer when a page needs to change.",
      ),
      rich(["If you want the site built and supported, see the ", website, " or ", contact, "."]),
      ...faqBlocks(QUERY_GUIDE_FAQS["create-a-website-with-ai"]),
    ],
  }),
  note({
    slug: "how-to-create-a-website-for-free",
    title: "How to create a website for free",
    excerpt:
      "How to create a website for free usually means a builder plan with limits. Check the domain, the ads, and whether the site can take a real business enquiry.",
    category: "Website",
    coverImage: "/images/insights/website-builder.jpg",
    publishedAt: "2026-12-22T18:20:00.000Z",
    blocks: [
      paragraph(
        "How to create a website for free, and create a website for free, usually means signing up to a website builder and publishing on the builder’s address. That can be enough to test an idea. It is often not enough once customers expect a business name in the address and a page that can take an enquiry.",
      ),
      heading("How a free website is usually made"),
      bullets([
        "Choose a builder and a template.",
        "Add the business name, a short description, and a contact.",
        "Publish on the free address the builder provides.",
      ]),
      heading("How to create a website for business for free"),
      paragraph(
        "A free business website should still say what the business offers and how to make contact. Before you rely on the free plan, check whether it shows ads, limits the pages, or blocks a custom domain. Those limits become a problem when a customer tries to take the site seriously.",
      ),
      heading("What free usually leaves out"),
      paragraph(
        "A custom domain, a business email, a shop checkout, and ongoing support are often outside a free plan. If the site must represent the business, compare that free plan with a package that includes hosting, the domain, and support. Current Skytech Ghana prices are on the pricing page.",
      ),
      heading("When a free website is enough"),
      paragraph(
        "A free website can be enough for a short test, a personal page, or a temporary announcement. It is a weak home for a business that wants customers to trust the address, find the site on Google, and finish an enquiry without seeing another company’s ads.",
      ),
      heading("If you outgrow the free plan"),
      paragraph(
        "Move the site before the free address is printed on cards and signs. Choose a domain in the business name, copy the useful pages, and set the old address to point to the new one if the builder allows it. Then check that the phone and WhatsApp links still work.",
      ),
      rich([
        "Read ",
        { label: "is it cheaper to build or buy a website", href: "/insights/is-it-cheaper-to-build-or-buy-a-website" },
        ", or see the ",
        offers,
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["how-to-create-a-website-for-free"]),
    ],
  }),
  note({
    slug: "how-to-grow-my-business",
    title: "How to grow my business",
    excerpt:
      "How to grow my business, and how to grow a business, comes down to a clear offer, an easy next step, steady follow-up, and care for the customers who already paid.",
    category: "Website",
    coverImage: "/images/insights/team-meeting.jpg",
    publishedAt: "2026-12-22T18:25:00.000Z",
    blocks: [
      paragraph(
        "How to grow my business is rarely one tactic. Growth usually comes from making the offer easy to understand, making it easy to enquire or buy, following up every serious enquiry, and looking after the customers who already paid.",
      ),
      heading("Make the offer easy to find"),
      paragraph(
        "A customer who cannot understand the service will not enquire. The website, the Google listing, and the phone greeting should say the same thing. Search work helps only when the page itself is useful.",
      ),
      heading("Make the next step easy"),
      paragraph(
        "The customer should be able to call, message, book, or pay without hunting for the number. A missed WhatsApp message is a lost sale if nobody owns the follow-up.",
      ),
      heading("Keep the customers you already have"),
      paragraph(
        "A returning customer is cheaper to serve than a new one. Record who bought, who is waiting, and who needs a reminder. That is how a small team grows without losing the people who already trust the business.",
      ),
      rich([
        "A website can hold the offer. See the ",
        website,
        ". If enquiries are getting lost, read ",
        { label: "who to call back", href: "/insights/who-to-call-back" },
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["how-to-grow-my-business"]),
    ],
  }),
  note({
    slug: "seo-services-pricing",
    title: "SEO services pricing",
    excerpt:
      "SEO services pricing should follow the work and the period, not a promised ranking. This page explains what a quote should include and where current Skytech Ghana prices are listed.",
    category: "SEO",
    coverImage: "/images/insights/search.jpg",
    publishedAt: "2026-12-22T18:30:00.000Z",
    blocks: [
      paragraph(
        "SEO services pricing changes because the work changes. A short setup is not the same as several months of page updates, listing checks, and reports. A useful price says what will be done, how long the plan runs, and what the report will show.",
      ),
      heading("What an SEO quote should name"),
      bullets([
        "The pages that will be improved.",
        "Whether the Google listing is included.",
        "How often the work is done.",
        "What the report will show.",
        "The length of the plan.",
      ]),
      heading("What a price should not promise"),
      paragraph(
        "No honest SEO price can guarantee first place on Google. Ranking depends on the site, the competition, and the work after launch. Pay for named work and a clear report.",
      ),
      paragraph(
        "Skytech Ghana SEO plans are Silver for 1 month, Gold for 2 months, and Platinum for 4 months. Current amounts are on the pricing page.",
      ),
      rich([
        "See the ",
        offers,
        ", the ",
        seo,
        ", or read ",
        { label: "SEO pricing in Ghana", href: "/insights/seo-pricing-in-ghana" },
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["seo-services-pricing"]),
    ],
  }),
  note({
    slug: "seo-checker",
    title: "SEO checker",
    excerpt:
      "An SEO checker is useful when it shows whether Google can read the page and whether a customer can use it. This checklist covers the checks that matter.",
    category: "SEO",
    coverImage: "/images/insights/analytics.jpg",
    publishedAt: "2026-12-22T18:35:00.000Z",
    blocks: [
      paragraph(
        "An SEO checker is a way to review whether a website can be found and used. A score on its own is not the goal. The useful result is a list of problems a customer or Google would actually hit.",
      ),
      heading("Checks that matter"),
      bullets([
        "The page opens, and Google is allowed to read it.",
        "The title and main heading say what the page is about.",
        "The site works on a phone.",
        "Important pages are linked from the menu or the footer.",
        "The contact name and phone match the Google listing.",
        "Images are not so heavy that the page waits too long.",
        "Old addresses redirect when a page has moved.",
      ]),
      heading("What a checker cannot do"),
      paragraph(
        "A checker cannot promise a ranking, and it cannot replace reading the page as a customer. After the technical checks, open the site on a phone and try to call, enquire, or buy.",
      ),
      heading("How to use an SEO checker without chasing a score"),
      paragraph(
        "Run the check, write down the problems that stop a customer or stop Google, and fix those first. A missing title, a page that fails on a phone, or a contact number that does not match the listing matters more than a decorative score. Check again after the fix.",
      ),
      heading("Pages worth checking first"),
      bullets([
        "The home page.",
        "Each main service page.",
        "The contact page.",
        "Any page that should appear for a search the business cares about.",
      ]),
      rich(["If you want the pages reviewed and improved, see the ", seo, " or ", contact, "."]),
      ...faqBlocks(QUERY_GUIDE_FAQS["seo-checker"]),
    ],
  }),
  note({
    slug: "what-is-web-design",
    title: "What is web design",
    excerpt:
      "Web design is the planning of how a website looks and how a visitor moves through it, including the path to call, enquire, book, or pay.",
    category: "Website",
    coverImage: "/images/insights/designer.jpg",
    publishedAt: "2026-12-22T18:40:00.000Z",
    blocks: [
      paragraph(
        "What is web design? Web design is the planning of a website’s layout, type, colour, and the path a visitor takes. Good web design makes the offer clear and the next action obvious. Decoration that hides the phone number is not good design.",
      ),
      heading("Web design and web development"),
      paragraph(
        "Web design decides how the page should work for the visitor. Web development makes that page function: the buttons, the form, the booking, and the phone layout. A business site usually needs both.",
      ),
      heading("What web design includes"),
      bullets([
        "The order of information on the page.",
        "Type and spacing that can be read on a phone.",
        "Buttons that are easy to tap.",
        "A clear place for the next step.",
      ]),
      rich([
        "Read ",
        { label: "what is a website", href: "/insights/what-is-a-website" },
        " and ",
        { label: "web design and website design", href: "/insights/web-design-and-website-design" },
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["what-is-web-design"]),
    ],
  }),
  note({
    slug: "mobile-app-development-cost",
    title: "Mobile app development cost",
    excerpt:
      "Mobile app development cost depends on the screens, the platforms, and whether the app must take payment or connect to another system. Current package prices are on the pricing page.",
    category: "Mobile app",
    coverImage: "/images/insights/mobile-app.jpg",
    publishedAt: "2026-12-22T18:45:00.000Z",
    blocks: [
      paragraph(
        "Mobile app development cost is not one figure. A short business app, a larger app with more screens, and a marketplace are different jobs. The quote should say which platforms are included, what the admin side can do, and what support follows launch.",
      ),
      heading("What changes the cost"),
      bullets([
        "Android, iOS, or both.",
        "The number of screens and the types of users.",
        "Payments, alerts, maps, or a login.",
        "A connection to an existing website or office system.",
        "Support after the app is published.",
      ]),
      heading("Where to read the current prices"),
      paragraph(
        "Skytech Ghana publishes current mobile app package prices on the pricing page. Work outside those packages is quoted after the requirements are written down.",
      ),
      rich(["See the ", offers, ", the ", app, ", or ", contact, "."]),
      ...faqBlocks(QUERY_GUIDE_FAQS["mobile-app-development-cost"]),
    ],
  }),
  note({
    slug: "how-much-does-it-cost-to-create-a-website",
    title: "How much does it cost to create a website",
    excerpt:
      "How much it costs to create a website depends on the pages and on whether the site must take a booking or a payment. Website design cost is only part of the total.",
    category: "Website",
    coverImage: "/images/insights/website-cost.jpg",
    publishedAt: "2026-12-22T18:50:00.000Z",
    blocks: [
      paragraph(
        "How much does it cost to create a website, how much to build a website, and website design cost are usually the same question. The answer depends on what the site must do. A site that introduces the business costs less work than a shop that must take payment.",
      ),
      heading("What the cost is paying for"),
      bullets([
        "The pages and the layout.",
        "A domain in the business name.",
        "Hosting and a secure connection.",
        "A form, booking, or payment if the customer must finish that step.",
        "Support after launch.",
      ]),
      heading("Website design cost is not the whole cost"),
      paragraph(
        "A quote that prices only the design can leave out hosting, the domain, or support. Ask for the full list before you compare figures. Skytech Ghana website packages include the software, hosting, the domain, basic search setup, and maintenance. Current amounts are on the pricing page.",
      ),
      heading("How to compare two website quotes"),
      bullets([
        "Check that both quotes cover the same pages and the same next step.",
        "Check who owns the domain.",
        "Check whether hosting and a secure connection are included.",
        "Check who answers after launch, and for how long.",
        "Ignore a lower figure that leaves those items for later.",
      ]),
      heading("Why this page does not list a single amount"),
      paragraph(
        "A single public figure would be wrong for some jobs and out of date for others. The current package amounts stay on the pricing page, because that is the figure the invoice uses.",
      ),
      rich([
        "Read ",
        { label: "how much it costs to build a website in Ghana", href: "/insights/how-much-does-it-cost-to-build-a-website-in-ghana" },
        ", see the ",
        offers,
        ", or ",
        contact,
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["how-much-does-it-cost-to-create-a-website"]),
    ],
  }),
  note({
    slug: "360-virtual-tour",
    title: "360 virtual tour",
    excerpt:
      "A 360 virtual tour lets a visitor look around a space from one point. It helps a guest understand a room, a hall, or a property before they call or book.",
    category: "Virtual tour",
    coverImage: "/images/insights/hotel-room.jpg",
    publishedAt: "2026-12-22T18:55:00.000Z",
    blocks: [
      paragraph(
        "A 360 virtual tour lets a visitor stand in one point and look around the space. They can turn to the window, the door, and the rest of the room without visiting in person. That helps a guest decide whether to call or book.",
      ),
      heading("Where a 360 tour helps"),
      bullets([
        "A hotel room or suite.",
        "An apartment or short-stay rental.",
        "An event hall.",
        "A property listing.",
      ]),
      heading("360 view and a full walk"),
      paragraph(
        "One 360 view shows a single space. A fuller virtual tour can let the guest move from one space to the next. Start with the space that most affects the booking, then add more areas if the property needs them.",
      ),
      rich(["See the ", tour, ", or ", contact, "."]),
      ...faqBlocks(QUERY_GUIDE_FAQS["360-virtual-tour"]),
    ],
  }),
  note({
    slug: "virtual-tour",
    title: "Virtual tour",
    excerpt:
      "A virtual tour lets a guest look through a room or a property online before they call or book. It is used for hotels, apartments, event centres, and listings.",
    category: "Virtual tour",
    coverImage: "/images/insights/apartment.jpg",
    publishedAt: "2026-12-22T19:00:00.000Z",
    blocks: [
      paragraph(
        "A virtual tour is an online view of a real space. The guest can look around and, on a fuller tour, move through the property. A photo shows one angle. A tour helps the guest understand the space before they travel.",
      ),
      heading("What a virtual tour should lead to"),
      paragraph(
        "The tour is useful when the guest can still call, message, or book from the same visit. A tour with no next step leaves the guest to search again.",
      ),
      heading("One space, or a property"),
      paragraph(
        "The first tour can cover one room or suite. A larger property is planned after the number of spaces is known. Skytech Ghana virtual tour packages start with one space. Current prices are on the pricing page.",
      ),
      rich([
        "See the ",
        tour,
        ", read ",
        { label: "360 virtual tour", href: "/insights/360-virtual-tour" },
        ", or ",
        contact,
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["virtual-tour"]),
    ],
  }),
  note({
    slug: "inventory-management-software",
    title: "Inventory management software",
    excerpt:
      "Inventory management software records stock on hand, stock sold, and stock to reorder. It helps when a notebook or spreadsheet no longer matches the shelf.",
    category: "Software",
    coverImage: "/images/insights/dashboard.jpg",
    publishedAt: "2026-12-22T19:05:00.000Z",
    blocks: [
      paragraph(
        "Inventory management software keeps a record of what the business holds. When a sale is made, the stock figure should go down. When goods arrive, the figure should go up. The owner can then see what is low before the shelf is empty.",
      ),
      heading("What the software should show"),
      bullets([
        "The product name and the quantity on hand.",
        "Sales that reduce stock.",
        "Deliveries that increase stock.",
        "A low-stock list.",
        "A simple report for the day or the week.",
      ]),
      heading("Inventory and a POS system"),
      paragraph(
        "A POS system records the sale at the counter. Inventory software keeps the stock figure honest. Many shops need both, so the sale and the shelf stay in step.",
      ),
      rich([
        "Read ",
        { label: "POS system", href: "/insights/pos-system" },
        ", or ",
        contact,
        " if you need the software built around the way the shop already works.",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["inventory-management-software"]),
    ],
  }),
  note({
    slug: "pos-system",
    title: "POS system",
    excerpt:
      "A POS system records a sale at the counter, including the product, the payment, and the stock change. Shops and restaurants use it so the day’s sales are not kept only in a notebook.",
    category: "Software",
    coverImage: "/images/insights/checkout.jpg",
    publishedAt: "2026-12-22T19:10:00.000Z",
    blocks: [
      paragraph(
        "A POS system, or point of sale system, is the tool used when a customer pays. It records what was sold, how it was paid, and, when stock is connected, what is left on the shelf.",
      ),
      heading("What a shop POS should do"),
      bullets([
        "Find the product and the price quickly.",
        "Record cash, Mobile Money, or card.",
        "Print or send a receipt.",
        "Reduce stock when the sale is saved.",
        "Show the day’s sales.",
      ]),
      heading("What a restaurant POS should do"),
      paragraph(
        "A restaurant also needs the order to reach the kitchen and the bill to match what was served. The best system is the one staff can use during a busy hour.",
      ),
      rich([
        "For a fuller comparison, read ",
        { label: "Best POS System in Ghana 2026", href: "/insights/best-pos-system-in-ghana-2026" },
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["pos-system"]),
    ],
  }),
  note({
    slug: "website-hosting-cost",
    title: "Website hosting cost",
    excerpt:
      "Website hosting cost, the cost of hosting a website, and how much it costs to host a website depend on the site and the support included. Current Skytech Ghana package prices are on the pricing page.",
    category: "Website",
    coverImage: "/images/insights/servers.jpg",
    publishedAt: "2026-12-22T19:15:00.000Z",
    blocks: [
      paragraph(
        "Website hosting cost is the cost of keeping the website online. How much does it cost to host a website depends on the type of site, the storage, and whether someone answers when the site is down. Hosting is separate from the domain, even when both are sold together.",
      ),
      heading("What hosting pays for"),
      bullets([
        "A place for the pages to live.",
        "A secure connection for visitors.",
        "Enough capacity for the expected visits.",
        "Backups, if the plan includes them.",
        "Someone to contact when the site fails.",
      ]),
      heading("Hosting in a website package"),
      paragraph(
        "Skytech Ghana website packages include hosting for the first year, together with the software, the domain, basic search setup, and maintenance. Renewal after that year is listed with the package. Current amounts are on the pricing page.",
      ),
      heading("Hosting cost and domain cost are different"),
      paragraph(
        "The domain is the address. Hosting is the place the pages live. A business can pay for one and still be unable to open the site if the other has expired. Ask for both renewal dates, and keep the domain in the business name.",
      ),
      heading("What a low hosting price can leave out"),
      paragraph(
        "A low hosting price can leave out backups, a secure connection, or a person who answers when the site is down. Ask what happens if the site fails on a weekend, and who restores it.",
      ),
      rich([
        "Read ",
        { label: "hosting is part of the offer", href: "/insights/hosting-is-part-of-the-offer" },
        ", see the ",
        offers,
        ", or ",
        contact,
        ".",
      ]),
      ...faqBlocks(QUERY_GUIDE_FAQS["website-hosting-cost"]),
    ],
  }),
  regionNote(
    "website-development-in-upper-east-region",
    "Website development in Upper East Region",
    "the Upper East Region",
    "/images/insights/market.jpg",
    "2026-12-22T19:20:00.000Z",
  ),
  regionNote(
    "website-development-in-northern-region",
    "Website development in Northern Region",
    "the Northern Region",
    "/images/insights/office-studio.jpg",
    "2026-12-22T19:25:00.000Z",
  ),
  regionNote(
    "website-development-in-central-region",
    "Website development in Central Region",
    "the Central Region",
    "/images/insights/companies-office.jpg",
    "2026-12-22T19:30:00.000Z",
  ),
  regionNote(
    "website-development-in-greater-accra-ghana",
    "Website development in Greater Accra, Ghana",
    "Greater Accra",
    "/images/insights/map-phone.jpg",
    "2026-12-22T19:35:00.000Z",
  ),
];
