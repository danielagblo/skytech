import type { BlogPost } from "@/app/lib/blog";
import type { ArticleFaq } from "@/app/lib/city-search-notes";

type Node = {
  type: string;
  tag?: string;
  text?: string;
  url?: string;
  children?: Node[];
};

type Part = string | { label: string; href: string };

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
const contact = { label: "contact Skytech Ghana", href: "/contact" };

export { GUIDE_LINKS } from "./guide-links";

export const GUIDE_FAQS: Record<string, ArticleFaq[]> = {
  "ai-agents-for-business-in-ghana": [
    {
      question: "What is an AI agent for a business?",
      answer:
        "An AI agent is software that can follow a set of instructions, use approved tools, and complete a repeated task, such as answering a common question or sorting an enquiry. A person should still review anything that affects money, contracts, or customer promises.",
    },
    {
      question: "How much does an AI agent cost?",
      answer:
        "The cost depends on the task, the systems it must connect to, and how closely a person must review the output. Skytech Ghana quotes this work after the task is written down. Current published packages are on the pricing page.",
    },
  ],
  "erp-system-in-ghana": [
    {
      question: "Should a business in Ghana use Odoo or custom ERP?",
      answer:
        "Odoo can fit when the business can work inside standard modules for sales, stock, and accounts. Custom software fits when the process is specific and a packaged system would force the team to keep using spreadsheets beside it.",
    },
    {
      question: "What makes ERP expensive?",
      answer:
        "The main costs are the number of modules, data cleanup, staff training, and connections to other tools. A quote that names only the licence leaves those costs for later.",
    },
  ],
  "seo-pricing-in-ghana": [
    {
      question: "What should monthly SEO include?",
      answer:
        "It should include the searches you want to be found for, the pages that answer those searches, the Google business listing, and a report that shows what changed. A plan that only promises a ranking is not enough.",
    },
    {
      question: "Where are Skytech Ghana SEO prices?",
      answer:
        "Silver, Gold, and Platinum SEO packages are listed on the pricing page, with the period and the work included.",
    },
  ],
  "real-estate-website-design-in-ghana": [
    {
      question: "Does a real estate website need online payment?",
      answer:
        "Not always. Many agencies first need a clear listing and an enquiry. Payment or booking can be added when the business is ready to take a deposit on the site.",
    },
  ],
  "website-redesign-in-ghana": [
    {
      question: "Will a redesign hurt Google rankings?",
      answer:
        "It can, if old addresses are deleted and not redirected. A careful redesign keeps useful pages, redirects old URLs, and checks Search Console after launch.",
    },
  ],
  "saas-development-in-ghana": [
    {
      question: "What is an MVP for SaaS?",
      answer:
        "An MVP is the smallest version a paying customer can use. It should complete the main task and record payment. Extra reports and roles can come later.",
    },
  ],
  "website-maintenance-cost-in-ghana": [
    {
      question: "Is hosting the same as maintenance?",
      answer:
        "No. Hosting keeps the files online. Maintenance also covers renewals, updates, backups, and changes after launch.",
    },
  ],
  "best-hotel-management-system-in-ghana-2026": [
    {
      question: "Can a hotel website connect to the management system?",
      answer:
        "Yes, when that is part of the brief. The website can collect a booking request, and the hotel system can hold the confirmed stay.",
    },
  ],
  "best-pos-system-in-ghana-2026": [
    {
      question: "Does a POS need to work offline?",
      answer:
        "It helps if the connection is unreliable. Ask how sales are stored when the internet drops, and how they sync later.",
    },
  ],
  "best-web-development-company-in-ghana-2026": [
    {
      question: "Should I choose the cheapest web development company?",
      answer:
        "Not if the low quote leaves out hosting, the domain, or support. Compare the full list of what is included.",
    },
  ],
  "updated-pricing-guide": [
    {
      question: "Where can I see the current Skytech Ghana prices?",
      answer: "The current package prices are on the pricing page.",
    },
  ],
  "complete-pricing-guide-2025": [
    {
      question: "Why are the amounts not repeated in this guide?",
      answer:
        "Package prices can be updated. The pricing page is the current source, and the invoice uses that source.",
    },
  ],
  "how-much-does-a-full-website-cost-in-ghana": [
    {
      question: "How much does a full website cost in Ghana?",
      answer:
        "The cost depends on the pages, the design, and whether a visitor must enquire, book, or pay. Skytech Ghana publishes the current package prices on the pricing page.",
    },
    {
      question: "What should a website quote include besides the pages?",
      answer:
        "Ask whether the quote includes the domain in the business name, hosting, a secure connection, search setup, and support after launch. A low first price often leaves those items out.",
    },
  ],
  "how-ai-automation-is-transforming-businesses-in-ghana": [
    {
      question: "Does AI automation replace staff?",
      answer:
        "It can reduce repeated copying and reminders. Staff still handle exceptions, sales conversations, and decisions.",
    },
  ],
  "best-web-development-company-in-accra": [
    {
      question: "Do I need a company based in Accra?",
      answer:
        "A local meeting can help. The more important test is live work, a written scope, and support after the site is public.",
    },
  ],
  "digital-transformation-in-ghana": [
    {
      question: "What should a small business digitise first?",
      answer:
        "Start with the process that currently loses information, often enquiries or payments. Then add automation.",
    },
  ],
  "seo-for-ghanaian-businesses": [
    {
      question: "How long does SEO take?",
      answer:
        "It depends on the site, the competition, and the work done. A new site is rarely visible immediately. Monthly work and a clear report are more useful than a promised date.",
    },
  ],
  "ai-chatbots-for-ghanaian-businesses": [
    {
      question: "Can a chatbot take payments?",
      answer:
        "It can send a customer to a payment page. A person or a proper checkout should confirm the amount and the order.",
    },
  ],
  "starting-an-online-store-in-ghana": [
    {
      question: "Can an online store in Ghana take Mobile Money?",
      answer: "Yes, when checkout is built to accept it. Test a real payment before launch.",
    },
  ],
  "best-crm-systems-for-ghanaian-businesses": [
    {
      question: "Is a spreadsheet enough as a CRM?",
      answer:
        "A spreadsheet can work for a very small list. It becomes hard when several people update it and follow-ups are missed.",
    },
  ],
  "cybersecurity-for-ghanaian-businesses": [
    {
      question: "What is the first cybersecurity step for a small business?",
      answer:
        "Secure the email and admin accounts with unique passwords and two-factor authentication, then back up the website and customer records.",
    },
  ],
};

function faqsFor(slug: string, fallback: ArticleFaq[]): ArticleFaq[] {
  return GUIDE_FAQS[slug] ?? fallback;
}

export const GUIDE_ARTICLES: BlogPost[] = [
  note({
    slug: "ai-agents-for-business-in-ghana",
    title: "AI Agents for Business in Ghana: Use Cases, Cost and Guardrails",
    excerpt:
      "An AI agent can handle a repeated task if the instructions, the data, and the human review are clear. This guide covers practical uses, what affects cost, and the limits a business should set.",
    category: "Software",
    coverImage: "/images/insights/dashboard.jpg",
    publishedAt: "2026-12-21T10:00:00.000Z",
    blocks: [
      paragraph(
        "AI Agents for Business in Ghana are useful when a team repeats the same digital task many times a day. An agent is not a replacement for staff. It is software that can read an approved source, follow written rules, and prepare a reply or a record for a person to check.",
      ),
      heading("Use cases that are realistic"),
      bullets([
        "Answer common questions from a published FAQ, and pass anything unclear to a person.",
        "Sort website or WhatsApp enquiries into the right list for follow-up.",
        "Draft a first reply that a staff member edits before it is sent.",
        "Remind the team about unpaid invoices or unfinished bookings.",
      ]),
      heading("What affects the cost"),
      paragraph(
        "Cost rises when the agent must connect to several systems, handle payments, or work with private customer records. A small agent that answers from an approved page is a smaller project than one that updates stock or sends invoices. Skytech Ghana quotes this work after the task is written down. Published packages are on the pricing page.",
      ),
      heading("Guardrails to set before launch"),
      bullets([
        "List the questions the agent may answer, and the questions it must hand to a person.",
        "Do not let it invent prices, delivery dates, or legal promises.",
        "Keep a log of what it said, so a staff member can review mistakes.",
        "Tell customers when they are speaking to an automated assistant.",
      ]),
      rich(["See the ", offers, ", or ", contact, " with the task you want the agent to handle."]),
      ...faqBlocks(
        faqsFor("ai-agents-for-business-in-ghana", []),
      ),
    ],
  }),
  note({
    slug: "erp-system-in-ghana",
    title: "ERP System in Ghana: Costs, Odoo vs Custom & Implementation",
    excerpt:
      "An ERP system joins sales, stock, accounts, and operations in one place. This guide explains cost factors, when Odoo is enough, and when custom software is the better fit.",
    category: "Software",
    coverImage: "/images/insights/laptop-code.jpg",
    publishedAt: "2026-12-21T10:05:00.000Z",
    blocks: [
      paragraph(
        "An ERP System in Ghana is software that keeps sales, stock, purchasing, and accounts on one record. The goal is to stop the same order being typed into a notebook, a spreadsheet, and a separate accounts file.",
      ),
      heading("Odoo or custom software"),
      paragraph(
        "Odoo is a packaged ERP. It can work well when the business can follow standard steps for quotations, stock, and invoices. Custom software is the better fit when the process is specific, such as a rental rule, a production step, or a report the packaged modules cannot produce without extra spreadsheets.",
      ),
      heading("What drives the cost"),
      bullets([
        "How many departments will use the system.",
        "How messy the current data is, and how much of it must be cleaned before import.",
        "Whether the ERP must connect to a website, a POS, or Mobile Money.",
        "Training, so staff actually use the new screens.",
      ]),
      heading("Implementation"),
      paragraph(
        "Start with one process, such as sales orders or stock. Import a clean sample of data. Train the people who will use it every day. Only then add the next module. A full switch on day one often fails because the old lists were never cleaned.",
      ),
      rich(["See the ", offers, ", or ", contact, " with the process the ERP must hold."]),
      ...faqBlocks(faqsFor("erp-system-in-ghana", [])),
    ],
  }),
  note({
    slug: "real-estate-website-design-in-ghana",
    title: "Real Estate Website Design in Ghana: Features, Trust and Cost",
    excerpt:
      "A property website should help a visitor find a listing, trust the agent, and send an enquiry. This guide covers the features that matter and what affects cost.",
    category: "Website",
    coverImage: "/images/insights/apartment.jpg",
    publishedAt: "2026-12-21T10:10:00.000Z",
    blocks: [
      paragraph(
        "Real Estate Website Design in Ghana should make a listing easy to check on a phone. A visitor wants the location area, the type of property, photos that load, and a clear way to call or WhatsApp the agent.",
      ),
      heading("Features that help a buyer or tenant"),
      bullets([
        "A listing page with photos, a short description, and the enquiry button.",
        "Filters for sale or rent, property type, and area.",
        "A map or clear location description, without hiding the contact.",
        "A page for the agency, with a real phone number and email.",
      ]),
      heading("Trust"),
      paragraph(
        "Trust comes from current listings, real photos, and contact details that match the Google listing. Old sold properties left on the site make visitors doubt the rest. If a virtual tour is available, it should end with the same enquiry action as the listing.",
      ),
      heading("Cost"),
      paragraph(
        "A simple agency site with a contact form costs less than a site with many listings, filters, and agent accounts. Current website package prices are on the pricing page. A larger property portal is quoted after the number of listings and user types is known.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Does a real estate website need online payment?",
          answer:
            "Not always. Many agencies first need a clear listing and an enquiry. Payment or booking can be added when the business is ready to take a deposit on the site.",
        },
      ]),
    ],
  }),
  note({
    slug: "website-redesign-in-ghana",
    title: "Website Redesign in Ghana: Cost, Process and Keeping Rankings",
    excerpt:
      "A redesign should improve the site without throwing away the pages Google already knows. This guide covers cost, the process, and how to keep rankings.",
    category: "Website",
    coverImage: "/images/insights/design-layout.jpg",
    publishedAt: "2026-12-21T10:15:00.000Z",
    blocks: [
      paragraph(
        "Website Redesign in Ghana is worth doing when the current site is slow, hard to use on a phone, or no longer matches the business. A new look alone is not enough. The new site still has to load, explain the offer, and keep the old page addresses working.",
      ),
      heading("Process"),
      bullets([
        "List the current pages and the searches that already bring visits.",
        "Decide what a visitor should do on the new site.",
        "Write the new pages, then map every old address to a new one.",
        "Test on a phone, then launch and watch Search Console for errors.",
      ]),
      heading("Keeping rankings"),
      paragraph(
        "If an old page address disappears and nothing redirects to the new page, Google treats it as a missing page. Keep the same main topics, redirect old URLs, and do not remove useful text just to make the page shorter. Rankings can still move after a redesign. The aim is to avoid an unnecessary drop caused by broken addresses.",
      ),
      heading("Cost"),
      paragraph(
        "Cost depends on the number of pages, whether content must be rewritten, and whether the site must keep a shop or booking system. Current website package prices are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Will a redesign hurt Google rankings?",
          answer:
            "It can, if old addresses are deleted and not redirected. A careful redesign keeps useful pages, redirects old URLs, and checks Search Console after launch.",
        },
      ]),
    ],
  }),
  note({
    slug: "seo-pricing-in-ghana",
    title: "SEO Pricing in Ghana: What Monthly SEO Should Cost and Include",
    excerpt:
      "Monthly SEO should be priced by the work included, not by a promised ranking. This guide explains what a useful SEO plan covers and where Skytech Ghana prices are listed.",
    category: "SEO",
    coverImage: "/images/insights/search.jpg",
    publishedAt: "2026-12-21T10:20:00.000Z",
    blocks: [
      paragraph(
        "SEO Pricing in Ghana varies because the work varies. A one-month setup is not the same as several months of page updates, listing checks, and reports. A useful quote says what will be done, how long the plan runs, and what the report will show.",
      ),
      heading("What monthly SEO should include"),
      bullets([
        "The searches the business wants to be found for.",
        "Page updates so those searches have a clear answer.",
        "Google business listing checks, so the name and phone match the site.",
        "A monthly report of what changed and what still needs work.",
      ]),
      heading("What a cheap plan often leaves out"),
      paragraph(
        "A low monthly fee can mean a ranking screenshot and no page work. It can also mean the business listing is ignored. Ask who writes the pages, who checks the listing, and whether anyone can promise first place. No honest SEO plan can guarantee the first result.",
      ),
      heading("Skytech Ghana SEO packages"),
      paragraph(
        "Skytech Ghana SEO runs as Silver for 1 month, Gold for 2 months, and Platinum for 4 months. Current prices and the work in each package are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks(faqsFor("seo-pricing-in-ghana", [])),
    ],
  }),
  note({
    slug: "saas-development-in-ghana",
    title: "SaaS Development in Ghana: Cost, MVP Scope and Billing Guide",
    excerpt:
      "SaaS is software customers pay to use online. This guide covers a small first version, what affects cost, and how billing should work.",
    category: "Software",
    coverImage: "/images/insights/code-screen.jpg",
    publishedAt: "2026-12-21T10:25:00.000Z",
    blocks: [
      paragraph(
        "SaaS Development in Ghana means building software that customers sign in to and pay for on a repeating basis. The first version should do one job well, not every idea on the list.",
      ),
      heading("MVP scope"),
      bullets([
        "One type of customer account.",
        "The main task that customer pays to complete.",
        "A simple admin view for the business.",
        "A billing step that records who has paid.",
      ]),
      heading("Cost"),
      paragraph(
        "Cost depends on the number of user types, the billing rules, and the other tools the product must connect to. A first version with one workflow is smaller than a full platform with several roles and reports. Skytech Ghana quotes SaaS work after the first version is written down. Published app packages are on the pricing page.",
      ),
      heading("Billing"),
      paragraph(
        "Decide whether customers pay monthly or yearly, what happens when a payment fails, and who can see invoices. Mobile Money, Paystack, or card payment can be used when the product is ready to collect money online. Do not launch billing until a failed payment has a clear next step.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "What is an MVP for SaaS?",
          answer:
            "An MVP is the smallest version a paying customer can use. It should complete the main task and record payment. Extra reports and roles can come later.",
        },
      ]),
    ],
  }),
  note({
    slug: "website-maintenance-cost-in-ghana",
    title: "Website Maintenance Cost in Ghana: What You Really Pay (2026)",
    excerpt:
      "Website maintenance is the work that keeps a site online, safe, and current after launch. This guide explains what you are paying for and what a quote should include.",
    category: "Website",
    coverImage: "/images/insights/servers.jpg",
    publishedAt: "2026-12-21T10:30:00.000Z",
    blocks: [
      paragraph(
        "Website Maintenance Cost in Ghana is often misunderstood. Maintenance is not only hosting. It is the work of keeping the domain renewed, the site online, the pages current, and small problems fixed.",
      ),
      heading("What you really pay for"),
      bullets([
        "Hosting, so the site stays available.",
        "Domain renewal, so the address does not expire.",
        "Updates and backups, so a fault can be reversed.",
        "Small content changes, such as a price, a photo, or a phone number.",
        "Someone who answers when the site is down.",
      ]),
      heading("What a low fee can hide"),
      paragraph(
        "A low monthly fee may cover hosting only. Content changes, security updates, and support then become extra invoices. Ask what is included, how quickly a change is made, and whether the domain is in the business name.",
      ),
      heading("Skytech Ghana"),
      paragraph(
        "Skytech Ghana website packages include hosting, the domain, and support for the first year. Current prices are on the pricing page. After that year, support continues with the same company.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Is hosting the same as maintenance?",
          answer:
            "No. Hosting keeps the files online. Maintenance also covers renewals, updates, backups, and changes after launch.",
        },
      ]),
    ],
  }),
  note({
    slug: "best-hotel-management-system-in-ghana-2026",
    title: "Best Hotel Management System in Ghana 2026: Features, Pricing & Comparison",
    excerpt:
      "The best hotel management system is the one that matches how the hotel takes bookings, rooms, and payments. This guide compares the features to check, without a paid ranking.",
    category: "Software",
    coverImage: "/images/insights/hotel-room.jpg",
    publishedAt: "2026-12-21T10:35:00.000Z",
    blocks: [
      paragraph(
        "Best Hotel Management System in Ghana 2026 is a search for a tool that can hold rooms, bookings, guests, and payments. There is no single best system for every hotel. A guesthouse and a larger hotel do not need the same screens.",
      ),
      heading("Features to compare"),
      bullets([
        "Room availability and booking records.",
        "Guest details and check-in notes.",
        "Invoices and payment status.",
        "A report the manager can read at the end of the day.",
        "Access for reception and management, with different permissions.",
      ]),
      heading("Pricing"),
      paragraph(
        "Packaged hotel software is often charged per month or per room. Custom software is quoted from the process. Ask what is included: setup, training, support, and payment connections. Current Skytech Ghana packages are on the pricing page. A custom hotel system is quoted after the rooms and booking steps are known.",
      ),
      heading("Comparison"),
      paragraph(
        "Compare a spreadsheet, a packaged hotel system, and custom software. A spreadsheet is cheap at the start and hard to share. Packaged software is faster if the hotel can follow its screens. Custom software fits when the hotel has a process the package cannot hold.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Can a hotel website connect to the management system?",
          answer:
            "Yes, when that is part of the brief. The website can collect a booking request, and the hotel system can hold the confirmed stay.",
        },
      ]),
    ],
  }),
  note({
    slug: "best-pos-system-in-ghana-2026",
    title: "Best POS System in Ghana 2026: Complete Guide for Retail & Restaurants",
    excerpt:
      "A POS system records sales, stock, and payments at the counter. This guide explains what retail shops and restaurants should compare.",
    category: "Software",
    coverImage: "/images/insights/checkout.jpg",
    publishedAt: "2026-12-21T10:40:00.000Z",
    blocks: [
      paragraph(
        "Best POS System in Ghana 2026 depends on the counter. A retail shop needs products, stock, and receipts. A restaurant needs tables or orders, a kitchen note, and a bill. The best system is the one staff can use quickly during a busy hour.",
      ),
      heading("Retail"),
      bullets([
        "Product list, prices, and barcodes if the shop uses them.",
        "Stock that goes down when a sale is recorded.",
        "Cash, Mobile Money, and card records.",
        "A daily sales report.",
      ]),
      heading("Restaurants"),
      bullets([
        "Orders that reach the kitchen without being rewritten.",
        "A bill that can be split or closed.",
        "A record of what was sold, so stock and purchasing can follow.",
      ]),
      heading("What to check before buying"),
      paragraph(
        "Ask whether the POS works when the internet is slow, who owns the sales data, and what the monthly fee includes. Current Skytech Ghana software packages are on the pricing page. A custom POS is quoted after the counter process is written down.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Does a POS need to work offline?",
          answer:
            "It helps if the connection is unreliable. Ask how sales are stored when the internet drops, and how they sync later.",
        },
      ]),
    ],
  }),
  note({
    slug: "best-web-development-company-in-ghana-2026",
    title: "Best Web Development Company in Ghana 2026: Complete Guide",
    excerpt:
      "The best web development company is the one that can show live work, explain the quote, and support the site after launch. This guide explains how to choose.",
    category: "Website",
    coverImage: "/images/insights/companies-office.jpg",
    publishedAt: "2026-12-21T10:45:00.000Z",
    blocks: [
      paragraph(
        "Best Web Development Company in Ghana 2026 is not a fixed ranking. Lists change, and a paid ranking is not a useful test. Choose a company that can show live websites, write down what the price includes, and stay reachable after launch.",
      ),
      heading("How to choose"),
      bullets([
        "Open three live sites on a phone.",
        "Ask who owns the domain.",
        "Ask what the quote includes: design, development, hosting, domain, search setup, and support.",
        "Ask who answers six months later.",
        "Send the same short brief to each company and compare the replies.",
      ]),
      heading("Skytech Ghana"),
      paragraph(
        "Skytech Ghana builds websites so a visitor can enquire, book, or pay. Packages include software, hosting, the domain, basic search setup, and support for the first year. Current prices are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Should I choose the cheapest web development company?",
          answer:
            "Not if the low quote leaves out hosting, the domain, or support. Compare the full list of what is included.",
        },
      ]),
    ],
  }),
  note({
    slug: "updated-pricing-guide",
    title: "Updated Pricing Guide",
    excerpt:
      "This updated pricing guide explains how Skytech Ghana packages are organised and where the current amounts are published.",
    category: "Website",
    coverImage: "/images/insights/website-cost.jpg",
    publishedAt: "2026-12-21T10:50:00.000Z",
    blocks: [
      paragraph(
        "Updated Pricing Guide: Skytech Ghana publishes current package prices on the pricing page. This article explains how those packages are grouped, so you can choose the right one before you compare amounts.",
      ),
      heading("Website packages"),
      paragraph(
        "Website work is grouped as a basic site, a standard business site, and an ecommerce or booking site. Each package includes the software, hosting, domain, basic search setup, and support for the first year. The current amounts are on the pricing page.",
      ),
      heading("SEO, apps, CRM, and tours"),
      paragraph(
        "SEO is sold as Silver, Gold, and Platinum, each with a set period. Mobile apps, CRM, and virtual tours have their own packages. Consulting and ads are quoted from the brief. Always use the pricing page for the current figure, because that is the figure the invoice uses.",
      ),
      rich(["Open the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Where can I see the current Skytech Ghana prices?",
          answer: "The current package prices are on the pricing page.",
        },
      ]),
    ],
  }),
  note({
    slug: "complete-pricing-guide-2025",
    title: "Complete Pricing Guide 2025",
    excerpt:
      "This complete pricing guide explains what each Skytech Ghana package is for and where to read the current published prices.",
    category: "Website",
    coverImage: "/images/insights/laptop-desk.jpg",
    publishedAt: "2026-12-21T10:55:00.000Z",
    blocks: [
      paragraph(
        "Complete Pricing Guide 2025: use this page to understand the packages. The live amounts stay on the pricing page, so a later price change does not leave an old figure in an article.",
      ),
      heading("How to read a package"),
      bullets([
        "Check what the customer should be able to do: enquire, book, or pay.",
        "Check that hosting, the domain, and support are included.",
        "Check the period: a website year, an SEO month block, or a monthly CRM plan.",
        "Ask for a written quote when the work is larger than a published package.",
      ]),
      heading("Where the amounts live"),
      paragraph(
        "Skytech Ghana keeps the current amounts on the pricing page. If an article and the pricing page ever disagree, the pricing page is the one to follow.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Why are the amounts not repeated in this guide?",
          answer:
            "Package prices can be updated. The pricing page is the current source, and the invoice uses that source.",
        },
      ]),
    ],
  }),
  note({
    slug: "how-much-does-a-full-website-cost-in-ghana",
    title: "How Much Does a Full Website Cost in Ghana?",
    excerpt:
      "A full website costs more when it needs more pages, custom design, or a way to take payment or a booking. This guide explains what to budget for and where the current prices are published.",
    category: "Website",
    coverImage: "/images/insights/website-cost.jpg",
    publishedAt: "2026-12-21T16:20:00.000Z",
    blocks: [
      paragraph(
        "How Much Does a Full Website Cost in Ghana? The cost depends on the number of pages, the design work, and whether the site must take an online payment or a booking. A short site that helps a customer call or send a message is a different job from a shop that must complete a sale.",
      ),
      paragraph(
        "If you are planning to take the business online, list what a visitor should be able to do before you compare quotes. That list shows whether a low price is complete, or whether hosting, the domain, or support will be added later. Skytech Ghana publishes the current package prices on the pricing page.",
      ),
      heading("Typical Price Breakdown for a Full Website"),
      heading("Standard Business Website", "h3"),
      paragraph(
        "This is the usual starting point for a company, clinic, school, or service provider. The site needs enough pages to explain the work, a layout that works on a phone, a contact or quote form, a WhatsApp link, basic search setup, and a map. Skytech Ghana sells this kind of work as the basic and standard website packages. The current amounts are on the pricing page.",
      ),
      heading("Corporate & Brand-Led Website", "h3"),
      paragraph(
        "An established organisation may need a more careful design, faster pages, stronger security, and a clearer search structure. If that work fits a published package, use the pricing page. If the brief is larger than those packages, ask for a written quote that names the pages and the support after launch.",
      ),
      heading("Full E-Commerce Store", "h3"),
      paragraph(
        "A shop or a booking site costs more because the customer must choose a product or a time, then pay or reserve. That work includes a catalogue, a cart or booking step, order handling, and a payment method the business can actually use, such as mobile money or a card. Skytech Ghana prices this as the ecommerce or booking package. The current amount is on the pricing page.",
      ),
      heading("What Else Should You Budget For?"),
      paragraph(
        "A website also needs the domain, hosting, and a secure connection so it can stay online. After launch it needs backups, updates, and small content changes. Skytech Ghana website packages include the software, hosting, the domain, basic search setup, and maintenance for the first year. Renewal after that year is listed with the package on the pricing page.",
      ),
      bullets([
        "Domain name: the address should be registered in the business name, so the business can keep it.",
        "Web hosting and SSL: the site needs a place to live and a secure connection for visitors.",
        "Ongoing maintenance: someone should still answer when a form, a photo, or a price needs to change.",
      ]),
      heading("What Separates a Real Investment from a Cheap Shortcut?"),
      paragraph(
        "Before you pay, confirm that the quote includes the domain in your own name, pages that load and work on a phone, on-page search setup so Google can read the site, and a written agreement for the timeline and the support after launch. A cheap quote that leaves those items out usually costs more once the site has to go live.",
      ),
      paragraph(
        "Skytech Ghana builds websites so a visitor can enquire, book, or pay. Packages include software, hosting, the domain, basic search setup, and support for the first year. Current prices are on the pricing page.",
      ),
      rich([
        "See the ",
        offers,
        ", read ",
        { label: "how much it costs to build a website in Ghana", href: "/insights/how-much-does-it-cost-to-build-a-website-in-ghana" },
        ", or ",
        contact,
        ".",
      ]),
      ...faqBlocks([
        {
          question: "How much does a full website cost in Ghana?",
          answer:
            "The cost depends on the pages, the design, and whether a visitor must enquire, book, or pay. Skytech Ghana publishes the current package prices on the pricing page.",
        },
        {
          question: "What should a website quote include besides the pages?",
          answer:
            "Ask whether the quote includes the domain in the business name, hosting, a secure connection, search setup, and support after launch. A low first price often leaves those items out.",
        },
      ]),
    ],
  }),
  note({
    slug: "how-ai-automation-is-transforming-businesses-in-ghana",
    title: "How AI Automation Is Transforming Businesses in Ghana (2026 Guide)",
    excerpt:
      "AI automation helps a business repeat a digital task with less manual copying. This 2026 guide explains practical uses and the limits.",
    category: "Software",
    coverImage: "/images/insights/analytics.jpg",
    publishedAt: "2026-12-21T11:00:00.000Z",
    blocks: [
      paragraph(
        "How AI Automation Is Transforming Businesses in Ghana is a practical question. The useful change is not a slogan. It is fewer repeated copies of the same message, the same invoice reminder, or the same enquiry sorting.",
      ),
      heading("Where automation helps"),
      bullets([
        "Sending a standard reply after a form is submitted.",
        "Moving a paid invoice to the next stage.",
        "Reminding a customer about a booking.",
        "Preparing a daily list of new enquiries.",
      ]),
      heading("What should stay with a person"),
      paragraph(
        "A person should still approve refunds, custom quotes, complaints, and anything that commits the business. Automation should follow written rules. If the rule is unclear, the task is not ready to automate.",
      ),
      heading("How to start"),
      paragraph(
        "Choose one repeated task. Write the steps. Decide what the software may do alone and what it must hand over. Then measure whether the team actually saves time.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Does AI automation replace staff?",
          answer:
            "It can reduce repeated copying and reminders. Staff still handle exceptions, sales conversations, and decisions.",
        },
      ]),
    ],
  }),
  note({
    slug: "best-web-development-company-in-accra",
    title: "Best Web Development Company in Accra: How to Choose the Right Partner",
    excerpt:
      "Choosing a web development company in Accra should be based on live work, a clear quote, and support after launch.",
    category: "Website",
    coverImage: "/images/insights/office-studio.jpg",
    publishedAt: "2026-12-21T11:05:00.000Z",
    blocks: [
      paragraph(
        "Best Web Development Company in Accra is a search for a partner, not only a nearby office. Distance helps if you want a meeting. The website itself is judged by whether a customer can use it on a phone.",
      ),
      heading("How to choose the right partner"),
      bullets([
        "Ask for live links and open them on a phone.",
        "Ask who writes the pages and who builds the forms or payments.",
        "Ask whether hosting, the domain, and support are in the quote.",
        "Ask who you call after launch.",
      ]),
      heading("Skytech Ghana in Accra"),
      paragraph(
        "Skytech Ghana designs and builds websites from Accra and continues to support them after launch. Current package prices are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Do I need a company based in Accra?",
          answer:
            "A local meeting can help. The more important test is live work, a written scope, and support after the site is public.",
        },
      ]),
    ],
  }),
  note({
    slug: "digital-transformation-in-ghana",
    title: "Digital Transformation in Ghana: How AI and Automation Are Reshaping Businesses",
    excerpt:
      "Digital transformation means moving a business process from paper and chats into a system the team can share. AI and automation help only after that process is clear.",
    category: "Software",
    coverImage: "/images/insights/team-meeting.jpg",
    publishedAt: "2026-12-21T11:10:00.000Z",
    blocks: [
      paragraph(
        "Digital Transformation in Ghana starts with a process the business already has: enquiries, sales, stock, bookings, or invoices. The first step is to put that process in one system. AI and automation come after the record is reliable.",
      ),
      heading("A practical order"),
      bullets([
        "Give the business a website customers can use.",
        "Keep enquiries and follow-ups on one customer list.",
        "Record sales, stock, or bookings in one place.",
        "Then automate reminders and standard replies.",
      ]),
      heading("Where AI fits"),
      paragraph(
        "AI can draft replies, sort messages, and summarise a list. It should not be the first purchase if the team still cannot see who paid or who is waiting. A clear record makes automation useful.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "What should a small business digitise first?",
          answer:
            "Start with the process that currently loses information, often enquiries or payments. Then add automation.",
        },
      ]),
    ],
  }),
  note({
    slug: "seo-for-ghanaian-businesses",
    title: "SEO for Ghanaian Businesses: Complete Guide to Ranking on Google",
    excerpt:
      "SEO helps a business appear when customers search on Google. This guide explains the pages, the listing, and the ongoing work. It does not promise a ranking.",
    category: "SEO",
    coverImage: "/images/insights/map-phone.jpg",
    publishedAt: "2026-12-21T11:15:00.000Z",
    blocks: [
      paragraph(
        "SEO for Ghanaian Businesses means making the website and the Google listing clear enough for a search engine to understand, and useful enough for a customer to stay. Ranking is earned. No company can honestly guarantee first place.",
      ),
      heading("The basics"),
      bullets([
        "Each important service should have a page that answers a real search.",
        "The page title and headings should say what the page is about.",
        "The site should work on a phone.",
        "The Google business listing should show the same name and phone as the website.",
      ]),
      heading("Ongoing work"),
      paragraph(
        "After launch, SEO continues with page updates, listing checks, and a report. Skytech Ghana SEO packages are Silver for 1 month, Gold for 2 months, and Platinum for 4 months. Current prices are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "How long does SEO take?",
          answer:
            "It depends on the site, the competition, and the work done. A new site is rarely visible immediately. Monthly work and a clear report are more useful than a promised date.",
        },
      ]),
    ],
  }),
  note({
    slug: "ai-chatbots-for-ghanaian-businesses",
    title: "AI Chatbots for Ghanaian Businesses: Complete Implementation Guide",
    excerpt:
      "An AI chatbot can answer common questions on a website or WhatsApp if the answers are approved and a person can take over.",
    category: "Software",
    coverImage: "/images/insights/phone-browsing.jpg",
    publishedAt: "2026-12-21T11:20:00.000Z",
    blocks: [
      paragraph(
        "AI Chatbots for Ghanaian Businesses are useful for opening hours, location, services, and other questions that already have a written answer. They are a poor fit for complaints, custom quotes, or anything the business has not approved.",
      ),
      heading("Implementation steps"),
      bullets([
        "Write the questions customers actually ask.",
        "Write the approved answers.",
        "Decide when the chat must hand over to a person.",
        "Test with real questions before customers see it.",
        "Review the chat log in the first weeks.",
      ]),
      heading("Website or WhatsApp"),
      paragraph(
        "A website chatbot helps visitors who are already on the site. A WhatsApp assistant helps customers who already message the business. In both cases, the handover to a person must be obvious.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Can a chatbot take payments?",
          answer:
            "It can send a customer to a payment page. A person or a proper checkout should confirm the amount and the order.",
        },
      ]),
    ],
  }),
  note({
    slug: "starting-an-online-store-in-ghana",
    title: "Starting an Online Store in Ghana: Step-by-Step Guide",
    excerpt:
      "An online store needs products, prices, checkout, and a way to confirm the order. This guide walks through the steps.",
    category: "Website",
    coverImage: "/images/insights/market.jpg",
    publishedAt: "2026-12-21T11:25:00.000Z",
    blocks: [
      paragraph(
        "Starting an Online Store in Ghana begins with the products and the payment, not the colours. A customer should be able to see the item, the price, and a way to pay or order.",
      ),
      heading("Steps"),
      bullets([
        "List the products, prices, and delivery or pickup rules.",
        "Choose a domain and hosting.",
        "Build product pages that work on a phone.",
        "Add checkout with Mobile Money, Paystack, or card payment.",
        "Test a full order, including the confirmation.",
        "Add search setup so the store can be found.",
      ]),
      heading("Cost"),
      paragraph(
        "An online store is a larger website than a brochure site, because it must complete a sale. Current ecommerce package prices are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Can an online store in Ghana take Mobile Money?",
          answer:
            "Yes, when checkout is built to accept it. Test a real payment before launch.",
        },
      ]),
    ],
  }),
  note({
    slug: "best-crm-systems-for-ghanaian-businesses",
    title: "Best CRM Systems for Ghanaian Businesses: Complete Guide",
    excerpt:
      "A CRM keeps enquiries, follow-ups, and payments on one list. This guide explains how to choose a system that the team will actually use.",
    category: "CRM",
    coverImage: "/images/insights/notebook.jpg",
    publishedAt: "2026-12-21T11:30:00.000Z",
    blocks: [
      paragraph(
        "Best CRM Systems for Ghanaian Businesses should be judged by daily use. A CRM is useful when the team can see who enquired, who needs a call back, and who has paid. A long feature list does not help if staff stay on WhatsApp only.",
      ),
      heading("What to compare"),
      bullets([
        "Can a new enquiry be added quickly?",
        "Can the team see the next follow-up?",
        "Can payment status sit beside the customer?",
        "Can more than one person use the same list?",
        "Who owns the data if you change systems?",
      ]),
      heading("Skytech Ghana CRM"),
      paragraph(
        "Skytech Ghana offers a customers management system for teams that need one list for leads, follow-ups, and payments. Current CRM pricing is on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "Is a spreadsheet enough as a CRM?",
          answer:
            "A spreadsheet can work for a very small list. It becomes hard when several people update it and follow-ups are missed.",
        },
      ]),
    ],
  }),
  note({
    slug: "cybersecurity-for-ghanaian-businesses",
    title: "Cybersecurity for Ghanaian Businesses: Essential Protection Guide",
    excerpt:
      "Basic cybersecurity protects accounts, customer data, and the website. This guide covers the essential steps a business should take.",
    category: "Software",
    coverImage: "/images/insights/support.jpg",
    publishedAt: "2026-12-21T11:35:00.000Z",
    blocks: [
      paragraph(
        "Cybersecurity for Ghanaian Businesses starts with ordinary habits. Most losses come from weak passwords, shared logins, fake emails, and websites that are not updated.",
      ),
      heading("Essential protection"),
      bullets([
        "Use a unique password for email, hosting, and admin accounts.",
        "Turn on two-factor authentication where it is offered.",
        "Limit who can change the website or the domain.",
        "Keep the website, plugins, and devices updated.",
        "Back up the site and the customer list.",
        "Train staff to check unexpected payment or password emails.",
      ]),
      heading("The website"),
      paragraph(
        "A business website should use HTTPS, keep admin access private, and have a named person who can respond if the site is changed without permission. Skytech Ghana website packages include hosting and support for the first year. Current prices are on the pricing page.",
      ),
      rich(["See the ", offers, ", or ", contact, "."]),
      ...faqBlocks([
        {
          question: "What is the first cybersecurity step for a small business?",
          answer:
            "Secure the email and admin accounts with unique passwords and two-factor authentication, then back up the website and customer records.",
        },
      ]),
    ],
  }),
];
