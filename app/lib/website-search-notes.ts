import type { BlogPost } from "@/app/lib/blog";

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

export type WebsiteSearchFaq = { question: string; answer: string };

function faqBlocks(faqs: WebsiteSearchFaq[]): Node[] {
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

export const WEBSITE_SEARCH_FAQS: Record<string, WebsiteSearchFaq[]> = {
  "what-is-a-website": [
    {
      question: "What is a website in simple words?",
      answer:
        "A website is a set of pages on the internet that a person opens with a web address. The pages can show a business, answer questions, and let the visitor call, enquire, book, or pay.",
    },
    {
      question: "What is the difference between a website and a web page?",
      answer:
        "A web page is one screen, such as the contact page. A website is the full set of pages that belong to the same address.",
    },
    {
      question: "Does a business in Ghana need a website?",
      answer:
        "A website helps when customers search for the business, want to check the service before they call, or need to book or pay online. A social page can introduce the business. A website is the place the business controls.",
    },
    {
      question: "What does a website need before customers can open it?",
      answer:
        "It needs a domain name, hosting so the pages stay online, and pages that work on a phone. After launch it also needs someone to keep the content and the contact details current.",
    },
  ],
};

export const WEBSITE_SEARCH_NOTES: BlogPost[] = [
  note({
    slug: "what-is-a-website",
    title: "What is a website?",
    excerpt:
      "A website is a set of pages on the internet that a person opens with a web address. This guide explains what a website is, how it works, and what a business website should help a visitor do.",
    category: "Website",
    coverImage: "/images/insights/phone-browsing.jpg",
    publishedAt: "2026-12-22T12:00:00.000Z",
    blocks: [
      paragraph(
        "What is a website? A website is a set of pages on the internet that a person opens with a web address, such as skytechghana.com. The pages sit on a computer that stays online, called a host. A visitor uses a browser on a phone or a computer to read the pages, tap a button, or send a form.",
      ),
      paragraph(
        "For a business, a website is the public place that explains the work and gives the customer a next step. That step may be a call, a WhatsApp message, a booking, or a payment. A page that only shows a logo leaves the customer to search again.",
      ),
      heading("What a website is made of"),
      paragraph(
        "A working website has a few parts that have to stay together. If one part is missing, the customer cannot use the site.",
      ),
      bullets([
        "A domain name: the address people type, such as skytechghana.com.",
        "Hosting: the online place that stores the pages and serves them when someone visits.",
        "Pages: the home page, the service pages, about, contact, and any shop or booking page.",
        "A secure connection: the padlock in the browser, so the visitor can trust the page.",
        "A way to act: a phone link, a form, a booking, or a payment.",
      ]),
      heading("Website, web page, and web address"),
      paragraph(
        "A web page is one screen. The contact page is a web page. The website is the whole set of pages under the same address. The web address, also called a URL, is what the visitor types or taps to open that page.",
      ),
      paragraph(
        "People sometimes say “site” when they mean one page, and “website” when they mean the whole business presence. In practice, a customer judges the business by whether the pages load, make sense on a phone, and show how to get in touch.",
      ),
      heading("How a website works"),
      paragraph(
        "When a person opens a web address, the browser asks the host for that page. The host sends the page back. The browser then shows the text, the photos, and the buttons. If the host is slow, or the photos are too heavy, the visitor waits and may leave.",
      ),
      paragraph(
        "Search engines such as Google also open the pages. They read the titles, the headings, and the words on the page, then decide whether the page answers a search. A website that uses the words customers actually type is easier to find than a website that only uses internal names.",
      ),
      heading("Types of websites a business uses"),
      heading("A website that introduces the business", "h3"),
      paragraph(
        "This is the first website many businesses need. It says who the business is, what it offers, where it works, and how to call. It is useful when the customer still wants to speak to someone before they buy.",
      ),
      heading("A website that takes an enquiry", "h3"),
      paragraph(
        "The visitor can send a form or start a WhatsApp chat from the page. The business then has a record of the request, instead of a missed call.",
      ),
      heading("A website that takes a booking or a payment", "h3"),
      paragraph(
        "A hotel, a clinic, a shop, or a rental business may need the visitor to choose a time or a product and finish the step online. That website needs a catalogue or a calendar, and a payment method the customer can actually use, such as Mobile Money or a card.",
      ),
      heading("What a useful business website should do"),
      bullets([
        "Say clearly what the business offers, in words a customer would use.",
        "Work on a phone, because many visitors in Ghana open sites on a phone.",
        "Show the next step on the first screens: call, enquire, book, or pay.",
        "Load without a long wait.",
        "Keep the domain in the business name, so the business can keep the address.",
        "Stay current after launch, including prices, photos, and contact details.",
      ]),
      heading("A website and a social media page"),
      paragraph(
        "A Facebook, Instagram, or TikTok page can introduce the business and start a conversation. The business does not own that page in the same way it owns a domain. The layout, the reach, and the rules can change. A website is the address the business controls, and the place a customer can return to without scrolling a feed.",
      ),
      paragraph(
        "Many businesses use both. The social page brings attention. The website holds the full offer and the next step.",
      ),
      heading("A website and Google"),
      paragraph(
        "Publishing a website does not put it at the top of Google. Google has to find the pages, read them, and decide they answer the search. That is why a website needs clear page titles, plain headings, working links, and pages that open on a phone. Search work continues after launch.",
      ),
      paragraph(
        "A business that wants to be found for a service in Accra, Kumasi, or another city should say that service and that place on the page, in ordinary language. Hidden keywords and copied pages do not help the customer, and they do not help the ranking.",
      ),
      heading("Who looks after a website"),
      paragraph(
        "A website is not finished on launch day. Someone has to renew the domain and the hosting, update the pages, and answer when a form or a photo needs to change. If that person is missing, the site slowly stops matching the business.",
      ),
      rich([
        "Skytech Ghana builds business websites and stays available after launch. See the ",
        website,
        ", check current packages on the ",
        offers,
        ", or ",
        contact,
        " if you already know what a visitor should be able to do.",
      ]),
      rich([
        "Related: ",
        { label: "how to build a website", href: "/insights/how-to-build-a-website" },
        ", ",
        { label: "how much it costs to build a website in Ghana", href: "/insights/how-much-does-it-cost-to-build-a-website-in-ghana" },
        ", and ",
        { label: "what a web developer does", href: "/insights/what-a-web-developer-does" },
        ".",
      ]),
      ...faqBlocks(WEBSITE_SEARCH_FAQS["what-is-a-website"]),
    ],
  }),
  note({
    slug: "top-website-development-companies-in-ghana",
    title: "Top website development companies in Ghana",
    excerpt:
      "A search for website development companies in Ghana returns many names. Choose a company that can show a live website, explain what the price includes, and still support the site after launch.",
    category: "Website",
    coverImage: "/images/insights/companies-office.jpg",
    publishedAt: "2026-12-12T10:30:00.000Z",
    blocks: [
      paragraph(
        "People search for the top website development companies and expect a ranked list. Those lists often change depending on who wrote or paid for the article. A more useful test is practical: can the company show a website that is already live, explain what the money covers, and still answer after the site is public?",
      ),
      heading("What the search is really asking"),
      paragraph(
        "Website development companies are not all doing the same work. The same search can return a freelancer, a seller of ready-made templates, a designer who hands the files to someone else, and a company that builds the site and keeps the hosting. They may use similar words. The service is not the same.",
      ),
      paragraph(
        "A hotel and an online shop need different websites. A company that is suitable for a simple one-page site may be the wrong choice for a booking system. Start by deciding what a customer should be able to do on the site, then look for a company that has already built that kind of site.",
      ),
      heading("Four kinds of company the search returns"),
      heading("The template desk", "h3"),
      paragraph(
        "This provider sends a form, chooses a template, and replaces the logo. The work is fast, and the page can look finished in a screenshot. Open it on a phone. If the button is hard to tap, or the text is still the template sample, the site has not been properly developed for the business.",
      ),
      heading("The design handoff", "h3"),
      paragraph(
        "The design may look strong. Then hosting goes to a second person, the domain to a third, and repairs to a fourth when a form stops working. The design was real, but the company that keeps the website running was never clearly responsible.",
      ),
      heading("The quote that grows", "h3"),
      paragraph(
        "The first message gives a small price. Hosting, the domain, SEO, and a later change then arrive as extra invoices. Ask for the full list before you agree. Software, hosting, domain, search setup, and maintenance decide whether the site can actually go live and stay online.",
      ),
      heading("The company that stays", "h3"),
      paragraph(
        "This is the company worth keeping on a shortlist. The same team plans the pages, builds the site, connects the domain, hosts it, and answers when a photo or a price needs to change. You are not passed to a new supplier every time the site needs a fix.",
      ),
      heading("How to test a company in one afternoon"),
      bullets([
        "Ask for three live website links, and open each one on your phone before you read the proposal.",
        "Ask who will own the domain on the day the site launches. If the answer is unclear, the business name may not be fully yours.",
        "Ask where the site will be hosted, and who you call if it goes down.",
        "Send the same short description to each company: what you sell, and whether a visitor should enquire, book, or pay.",
        "Keep the reply that explains which pages that description needs. Set aside a reply that only sends a price.",
      ]),
      heading("Where Skytech Ghana sits"),
      paragraph(
        "Skytech Ghana is a website development company in Accra. The website is built so a visitor can enquire, book, or pay during that visit. The package lists software, hosting, the domain, basic search setup, and maintenance together, so the site is not waiting on a second supplier before it can be used.",
      ),
      paragraph(
        "There are three website packages. A basic site is for a business that needs a clear page and a way to be contacted. The standard package is where most businesses start, with more pages, search setup, hosting, and support. Ecommerce or booking is for a visitor who should choose and pay, or reserve, without starting a new chat. Current prices are on the pricing page.",
      ),
      paragraph(
        "After launch, the same company continues. Hosting, the domain, and the person who answers stay with Skytech Ghana. That is the practical meaning of ongoing website support: building the site and looking after it are one job.",
      ),
      heading("A shortlist you can actually use"),
      paragraph(
        "Choose three companies. Give them the same requirements. Compare the live work, the written list of what is included, and who answers six months later. A list of twenty logos cannot make that comparison for you. One afternoon with three real replies can.",
      ),
      rich([
        "See the ",
        website,
        " and the ",
        offers,
        ". If the requirements are already clear, ",
        contact,
        ". Related: ",
        { label: "how much it costs to build a website in Ghana", href: "/insights/how-much-does-it-cost-to-build-a-website-in-ghana" },
        ", and ",
        { label: "how to choose website developers", href: "/insights/best-website-developers-in-ghana" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "how-much-does-it-cost-to-build-a-website-in-ghana",
    title: "How much does it cost to build a website in Ghana?",
    excerpt:
      "Website prices depend on what the site must do: a simple first website, a fuller business website, or a shop that can take payment or a booking.",
    category: "Website",
    coverImage: "/images/insights/website-cost.jpg",
    publishedAt: "2026-12-12T09:00:00.000Z",
    blocks: [
      paragraph(
        "How much does it cost to build a website in Ghana? The price depends on the work the website has to do. A site that only needs to present the business costs less than a site that must take an order, a booking, or a payment.",
      ),
      heading("Website design prices in Ghana"),
      paragraph(
        "Website prices are often quoted as one figure, then split later into design, hosting, a domain, and support. A clearer quote lists those items before work starts, so the amount on the package is the amount on the invoice.",
      ),
      paragraph(
        "Skytech Ghana prices a website as software, hosting, the domain, basic search setup, and maintenance. Those items are included together. Current prices are on the pricing page, because the amount depends on the package you choose.",
      ),
      heading("What changes the cost"),
      bullets([
        "A basic website, when the business needs a clear page and a way to be contacted.",
        "A standard website, where most businesses start, with more pages, search setup, hosting, and support.",
        "An ecommerce or booking website, when the customer must choose and pay, or reserve, on the site.",
        "Extra pages, a product catalogue, or a booking process, which add work beyond a short first site.",
        "What happens after launch: hosting, the domain, and maintenance for the year.",
      ]),
      heading("What a low quote often leaves out"),
      paragraph(
        "A low website price can leave out the domain, the hosting, or support after the site goes live. The business then waits while another provider is found. Ask who owns the domain, where the site is hosted, and who answers six months later.",
      ),
      heading("Build, or a website builder"),
      paragraph(
        "A website builder can look cheaper at the start. The monthly fee, the domain, and the time spent writing the pages still add up, and the site may still fail to collect enquiries properly. A professionally built site costs more up front when it includes hosting, the domain, search setup, and support. Which option is cheaper depends on whether someone will keep the builder site up to date.",
      ),
      rich([
        "Compare the website packages on the ",
        offers,
        ", or read what the ",
        website,
        " includes. If you already know what a visitor should do on the site, ",
        contact,
        " and describe that.",
      ]),
      rich([
        "Related: ",
        { label: "Is it cheaper to build or buy a website?", href: "/insights/is-it-cheaper-to-build-or-buy-a-website" },
        ", ",
        { label: "website cost in Accra", href: "/insights/website-cost-in-accra" },
        ", and ",
        { label: "website cost in Kumasi", href: "/insights/website-cost-in-kumasi" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "top-10-websites-in-ghana",
    title: "What are the top 10 websites in Ghana?",
    excerpt:
      "There is no official top 10 of websites in Ghana. People do return to public services, news, banks, shops, and phone companies. This note explains what those sites do well.",
    category: "Website",
    coverImage: "/images/insights/phone-browsing.jpg",
    publishedAt: "2026-12-12T08:40:00.000Z",
    blocks: [
      paragraph(
        "What are the top 10 websites in Ghana? There is no official list, and traffic rankings change from month to month. The question usually means: which sites do people actually use, and what makes a website worth returning to.",
      ),
      heading("Sites people commonly open"),
      paragraph(
        "The sites below are examples of public websites that people commonly use. This is not a measured ranking, and it is not a claim that these are the ten largest by visits.",
      ),
      bullets([
        "ghana.gov.gh, for public services.",
        "gra.gov.gh, for tax and revenue services.",
        "bog.gov.gh, for the Bank of Ghana.",
        "myjoyonline.com, for news.",
        "graphic.com.gh, for news from the Daily Graphic.",
        "citinewsroom.com, for news.",
        "jumia.com.gh, for online shopping.",
        "mtn.com.gh, for a phone and data account.",
        "gcb.com.gh, for banking.",
        "melcom.com, for a shop catalogue.",
      ]),
      heading("What the useful ones have in common"),
      paragraph(
        "A site people return to makes the task clear on the first screen: pay a bill, read a story, check an account, or find a product. The next action is visible, the page works on a phone, and the organisation name is easy to confirm.",
      ),
      paragraph(
        "A business website does not need the traffic of a news site. It needs the same clarity. A visitor should see what is offered, and be able to enquire, book, or pay without searching for the phone number.",
      ),
      heading("How to judge a website, rather than a list"),
      bullets([
        "The first screen says what the organisation does.",
        "The page loads and can be used on a phone.",
        "The next action, such as apply, pay, book, or call, is easy to find.",
        "The contact details match the Google listing and the social pages.",
        "The site is still updated, so hours, prices, and products are current.",
      ]),
      rich([
        "If the site you need is your own, start with the ",
        website,
        ". A business website is useful when a customer can complete the visit there.",
      ]),
    ],
  }),
  note({
    slug: "top-5-website-builders",
    title: "What are the top 5 website builders?",
    excerpt:
      "Wix, Squarespace, WordPress, Shopify, and Webflow are five widely used website builders. Each one fits a different kind of site.",
    category: "Website",
    coverImage: "/images/insights/website-builder.jpg",
    publishedAt: "2026-12-12T08:20:00.000Z",
    blocks: [
      paragraph(
        "What are the top 5 website builders? There is no single official ranking. Five names come up often because many people use them to publish a site without writing the software themselves: Wix, Squarespace, WordPress, Shopify, and Webflow.",
      ),
      heading("Five widely used website builders"),
      heading("Wix", "h3"),
      paragraph(
        "Wix is a website builder with templates and a visual editor. It suits a small site that someone on the team is willing to edit. The plan, the domain, and any paid apps are separate costs over time.",
      ),
      heading("Squarespace", "h3"),
      paragraph(
        "Squarespace is a website builder known for designed templates. It suits a portfolio, a simple business page, or a small shop. The look is guided by the template, so a very specific layout can be harder to achieve.",
      ),
      heading("WordPress", "h3"),
      paragraph(
        "WordPress can be a hosted builder or software you install. It can grow into a large site, and it also needs updates, hosting, and someone who understands the setup. A neglected WordPress site is a common reason a page stops working well.",
      ),
      heading("Shopify", "h3"),
      paragraph(
        "Shopify is a website builder built for selling. Products, checkout, and orders are the centre of it. It fits a shop better than a page that only needs to explain a service and collect an enquiry.",
      ),
      heading("Webflow", "h3"),
      paragraph(
        "Webflow is a website builder with more control over layout. It suits a designed marketing site when someone can maintain it. It takes longer to learn than a simple template editor.",
      ),
      heading("When a builder is enough"),
      paragraph(
        "A website builder is enough when the site is small, someone will keep it current, and the next action is simple. It is a weaker fit when the page must match a real booking or sales process, or when nobody on the team will own the edits.",
      ),
      rich([
        "If you would rather have the site built and maintained, see the ",
        website,
        ". Related: ",
        { label: "Is it cheaper to build or buy a website?", href: "/insights/is-it-cheaper-to-build-or-buy-a-website" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "is-web-design-still-in-demand-in-2026",
    title: "Is web design still in demand in 2026?",
    excerpt:
      "Yes. Businesses still need a website that can be found, read on a phone, and used to enquire, book, or pay.",
    category: "Website",
    coverImage: "/images/insights/team-work.jpg",
    publishedAt: "2026-12-12T08:00:00.000Z",
    blocks: [
      paragraph(
        "Is web design still in demand in 2026? Yes. People still look up a business before they call, and they still leave a page that is hard to use. Web design and web development are still the work of making that page clear and able to take the next action.",
      ),
      heading("What is still being asked for"),
      paragraph(
        "Businesses are not only asking for a new look. They ask for the pages, the text, the form or payment, hosting, and a site that works on a phone. A design that cannot collect an enquiry does not finish the job.",
      ),
      bullets([
        "A first website, for a business that is still only on social pages or in chats.",
        "A replacement site, when the current page is slow, hard to use, or out of date.",
        "Responsive web design, so the same site works on a phone and a computer.",
        "An ecommerce website, when the customer should choose and pay on the page.",
        "Search setup, so the site can be found for the words people type.",
      ]),
      heading("What changed, and what did not"),
      paragraph(
        "Templates and website builders made a basic page easier to start. They did not remove the need for someone to decide what the page is for, write it, connect the domain, and keep it working. In 2026 that decision is still web design work.",
      ),
      paragraph(
        "A web designer is still needed when the business wants the page to match the service, not only to fill a template. A web developer is still needed when the page must store an order, take a booking, or connect to the way the team already works.",
      ),
      heading("Demand follows the sale"),
      paragraph(
        "Web design stays in demand where a customer must trust the business before paying. A clear site, a visible next action, and a page that can be found are still how many of those visits start.",
      ),
      rich([
        "Skytech Ghana still builds websites for that reason. See the ",
        website,
        ", or read ",
        { label: "what a web design company does", href: "/insights/web-design-company-and-web-development-company" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "is-it-cheaper-to-build-or-buy-a-website",
    title: "Is it cheaper to build or buy a website?",
    excerpt:
      "A website builder plan can cost less at the start. A professionally built site can cost less over the year if hosting, the domain, and support are already included.",
    category: "Website",
    coverImage: "/images/insights/laptop-desk.jpg",
    publishedAt: "2026-12-12T07:40:00.000Z",
    blocks: [
      paragraph(
        "Is it cheaper to build or buy a website? Buying usually means a website builder: you pay a plan and put the pages together yourself. Building means someone designs and develops the site for the work it has to do. The cheaper choice is the one that still works after the first month.",
      ),
      heading("What buying a website usually includes"),
      paragraph(
        "A website builder often starts with a template. You write the pages, add the photos, and connect a domain. The plan may be monthly or yearly. Themes, apps, a shop feature, and your own time are easy to leave out of the first comparison.",
      ),
      heading("What building a website usually includes"),
      paragraph(
        "A built website is priced for the pages and the action the customer should take. With Skytech Ghana, the website package includes the software, hosting, the domain, basic search setup, and maintenance. Current prices are on the pricing page.",
      ),
      heading("When buying is cheaper"),
      bullets([
        "The site is small, and the next action is only a contact form or a phone number.",
        "Someone on the team will write the pages and keep them current.",
        "You do not need a booking process, a catalogue, or a payment that matches how you already sell.",
      ]),
      heading("When building costs less over time"),
      bullets([
        "Nobody has time to maintain the builder site, so it goes out of date.",
        "The page must take an order or a booking, and the builder add-ons keep growing.",
        "Hosting, the domain, and fixes would otherwise be bought from separate suppliers.",
        "The site must be written for the words customers type, not only published.",
      ]),
      heading("Compare the full year"),
      paragraph(
        "Add the plan, the domain, the apps, and the hours someone will spend. Then compare that with a built site that already includes hosting, the domain, search setup, and support. The cheaper start is not always the cheaper year.",
      ),
      rich([
        "See the ",
        offers,
        " if you want the built option listed in one place. Related: ",
        { label: "What are the top 5 website builders?", href: "/insights/top-5-website-builders" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "seven-cs-of-a-website",
    title: "What are the 7 C's of a website?",
    excerpt:
      "The 7 C's of a website are context, content, community, customization, communication, connection, and commerce. Each one is a check on whether the site is useful.",
    category: "Website",
    coverImage: "/images/insights/design-layout.jpg",
    publishedAt: "2026-12-12T07:20:00.000Z",
    blocks: [
      paragraph(
        "What are the 7 C's of a website? They are a common checklist for web design: context, content, community, customization, communication, connection, and commerce. A business site does not need all seven at full strength. It does need the ones that help a visitor complete the visit.",
      ),
      heading("Context"),
      paragraph(
        "Context is the layout and the feel of the page. The first screen should show whose site it is and what the visitor can do. A crowded page hides the service.",
      ),
      heading("Content"),
      paragraph(
        "Content is the words, photos, and details the visitor came for. It should answer the question they searched for, in plain language, and stay current.",
      ),
      heading("Community"),
      paragraph(
        "Community is the way people relate to the business on the site: real reviews, a place to ask a question, or updates the business actually posts. An empty comment area is not community.",
      ),
      heading("Customization"),
      paragraph(
        "Customization means the site fits the visitor or the service. That can be as simple as a page for each service, so a person looking for one thing is not made to read everything.",
      ),
      heading("Communication"),
      paragraph(
        "Communication is how the visitor reaches the business. A form, a call button, or WhatsApp should be easy to find, and someone should answer.",
      ),
      heading("Connection"),
      paragraph(
        "Connection is the links that help the visitor move: to a service page, to pricing, to the contact page, and to the Google listing that shows the same name and phone number.",
      ),
      heading("Commerce"),
      paragraph(
        "Commerce is the ability to pay or book when that is the point of the visit. A shop page needs the product, the payment, and a confirmation. A service page needs a clear way to enquire or book.",
      ),
      heading("Use the list as a check"),
      paragraph(
        "Open the site on a phone. If context, content, and communication are weak, fix those before adding more pages. Commerce matters as soon as the visit should end in a payment or a booking.",
      ),
      rich([
        "The ",
        website,
        " is built so a visitor can enquire, book, or pay.",
      ]),
    ],
  }),
  note({
    slug: "best-website-developers-in-ghana",
    title: "Best website developers in Ghana",
    excerpt:
      "The best website developers are the ones who can show live work, explain what is included, and stay reachable after launch. This note explains how to choose.",
    category: "Website",
    coverImage: "/images/insights/developers.jpg",
    publishedAt: "2026-12-12T07:00:00.000Z",
    blocks: [
      paragraph(
        "People search for the best website developers, the top website developers, and the top 20 website developers. A numbered list goes out of date, and a paid ranking is not a useful test. A better test is whether the developer can build the page your customer needs and still answer after it is live.",
      ),
      heading("Top website developers in Ghana: what to check"),
      bullets([
        "Ask to see live sites, and open them on a phone.",
        "Ask what the quote includes: design, development, hosting, the domain, search setup, and support.",
        "Ask who owns the domain after launch.",
        "Ask who fixes the site six months later, and whether that is the same team.",
        "Ask how the page will collect an enquiry, a booking, or a payment.",
        "Ask how long the first version takes, and what you must send before work starts.",
      ]),
      heading("Top 20 website developers in Ghana"),
      paragraph(
        "A search for the top 20 website developers usually wants a shortlist. Build that shortlist from live work, not from a copied ranking. Keep the developers who can explain the service in plain language, show a site that works on a phone, and put hosting and support in writing.",
      ),
      paragraph(
        "Twenty names are less useful than three developers you can actually compare. Send each the same requirements: what the business does, what the customer should be able to do on the site, and whether the site must sell or take a booking.",
      ),
      heading("Freelance web developer or a company"),
      paragraph(
        "A freelance web developer can be the right fit for a small site when that person also handles hosting and later changes. A website company is the better fit when design, development, the domain, and support should stay with one team.",
      ),
      heading("Website developers and web designers"),
      paragraph(
        "A web designer shapes the page. A web developer builds it so it works. Many projects need both. Ask who does each part, so the design is not handed to someone who never saw the requirements.",
      ),
      rich([
        "Skytech Ghana builds websites and continues to support them after launch. See the ",
        website,
        ", or read about a ",
        { label: "website company in Ghana", href: "/insights/website-company-in-ghana" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "website-company-in-ghana",
    title: "Website company in Ghana",
    excerpt:
      "A website company should build the site, put it on a domain, host it, and stay available after launch. This note explains what a business website needs to do.",
    category: "Website",
    coverImage: "/images/insights/office-studio.jpg",
    publishedAt: "2026-12-12T06:40:00.000Z",
    blocks: [
      paragraph(
        "A website company is hired to do more than design a homepage. The company should plan the pages, build them, connect the domain, host the site, and leave a way for a customer to enquire, book, or pay.",
      ),
      heading("Website in Ghana: what the page has to do"),
      paragraph(
        "A business website is often opened on a phone, from a search, a map listing, or a shared link. The page should load, explain the service, and show the next action without a long search. If the customer still has to start a chat to learn the basics, the site is only a poster.",
      ),
      heading("What to expect from the company"),
      bullets([
        "Web design for the pages the business actually needs.",
        "Web development, so forms, bookings, or payments work.",
        "A domain and hosting, listed in the same package.",
        "Search setup, so the site can be found for the words people type.",
        "Maintenance, and a person who answers after launch.",
      ]),
      heading("Website company, web design company, or agency"),
      paragraph(
        "The names overlap. A web design company, a web development company, a website development company, and a web development agency should all be able to say who designs, who builds, and who hosts. Choose the one that keeps those parts together if you do not want to manage several suppliers.",
      ),
      heading("Skytech Ghana"),
      paragraph(
        "Skytech Ghana is a website company. The website package includes the site, hosting, the domain, basic search setup, and support for the year. A simpler page, a fuller business site, and a shop or booking page are separate packages. Current prices are on the pricing page.",
      ),
      rich([
        "Read the ",
        website,
        ", compare the ",
        offers,
        ", or ",
        contact,
        ".",
      ]),
    ],
  }),
  note({
    slug: "website-designers-in-accra",
    title: "Website designers in Accra",
    excerpt:
      "Website designers in Accra should be judged by live work, a clear quote, and who stays after launch. This note explains how to choose a web designer.",
    category: "Website",
    coverImage: "/images/insights/designer.jpg",
    publishedAt: "2026-12-12T06:20:00.000Z",
    blocks: [
      paragraph(
        "Website designers in Accra are searched for by businesses that want a page built nearby, and by people who type web design near me or website developer near me. Distance matters less than whether the designer can show live work and stay reachable when the page needs a change.",
      ),
      heading("Best web designer in Accra"),
      paragraph(
        "The best web designer in Accra for your business is the one whose live sites match the work you need. A designer who makes strong brochure pages may not be the right person for a shop or a booking page. Open the work on a phone before you compare prices.",
      ),
      heading("Web designer, freelance web designer, or a team"),
      paragraph(
        "A freelance web designer can suit a small site if that person also builds it, or works with someone who does. A team is useful when web design, web development, hosting, and later support should stay together.",
      ),
      heading("Questions to ask website designers in Accra"),
      bullets([
        "Which live sites can I open, and were they built for a similar purpose?",
        "Does the quote include hosting, the domain, and maintenance?",
        "Will the site work on a phone?",
        "Who writes the pages, and who adds search setup?",
        "Who do I call after launch?",
      ]),
      heading("Near me still means the work has to travel"),
      paragraph(
        "Web design near me is a useful search when you want a call or a meeting. The site itself is judged by the page a customer opens, wherever that customer is. Ask for the live link, not only a screenshot.",
      ),
      rich([
        "Skytech Ghana designs and builds websites from Accra. See the ",
        website,
        ", or read ",
        { label: "how to choose website developers", href: "/insights/best-website-developers-in-ghana" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "web-development-and-website-development",
    title: "Web development and website development",
    excerpt:
      "Web development and website development mean planning, building, and launching a site that people can use.",
    category: "Website",
    coverImage: "/images/insights/code-screen.jpg",
    publishedAt: "2026-12-11T16:00:00.000Z",
    blocks: [
      paragraph(
        "Web development and website development are close names for the same work: building a site that works, not only a picture of a page. Web design decides what the visitor sees. Development makes the pages load, the form send, and the booking or payment finish.",
      ),
      heading("Web development, website development, and web dev"),
      paragraph(
        "Web development, website development, and the short form web dev all describe building for the web. A small business site and a larger web application both sit under that name. The requirements should say which one you need.",
      ),
      heading("Web design and development"),
      paragraph(
        "Web design and development belong together on a business site. Design without development leaves a layout that cannot collect the enquiry. Development without design leaves a working page that is hard to understand.",
      ),
      heading("Web programming"),
      paragraph(
        "Web programming is the code behind the page: the structure, the behaviour in the browser, and the work on the server when the site stores an order or a booking. A simple site needs less of it. A shop or a booking page needs more.",
      ),
      heading("What a finished development job includes"),
      bullets([
        "Pages that match the service, written so a visitor can follow them.",
        "A layout that works on a phone and a computer.",
        "The next action: enquire, book, or pay.",
        "A domain, hosting, and a way to update the site.",
        "Search setup, so the finished site can also be found.",
      ]),
      rich([
        "Skytech Ghana does website development as part of the ",
        website,
        ". Related: ",
        { label: "web application development", href: "/insights/web-application-development" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "web-design-and-website-design",
    title: "Web design and website design",
    excerpt:
      "Web design and website design mean planning a page: what it says, how it looks, and where the visitor goes next.",
    category: "Website",
    coverImage: "/images/insights/design-desk.jpg",
    publishedAt: "2026-12-11T15:40:00.000Z",
    blocks: [
      paragraph(
        "Web design and website design mean the same work in most searches: deciding how a site looks, what it says, and how a visitor moves through it. Good design makes the service obvious and puts the next action where it can be taken.",
      ),
      heading("What website design includes"),
      bullets([
        "The first screen: the name, the service, and the button.",
        "The pages: home, services, about, contact, and any shop or booking page.",
        "Type, colour, and photos that support the service.",
        "A layout that holds together on a phone.",
        "Forms, buttons, and links that are easy to tap.",
      ]),
      heading("Web design is not only the look"),
      paragraph(
        "A designed page that hides the price, the service, or the contact option has not finished the design. Website design includes the order of the information, because that order decides whether the visitor stays.",
      ),
      heading("Web designer and web design services"),
      paragraph(
        "A web designer plans and shapes the page. Web design services may also include building the site, or they may stop at the layout. Ask which one you are buying. A layout file is not a live website.",
      ),
      rich([
        "See how the ",
        website,
        " treats design as part of a page that can take the next action. Related: ",
        { label: "responsive web design", href: "/insights/responsive-web-design" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "web-design-company-and-web-development-company",
    title: "Web design company and web development company",
    excerpt:
      "A web design company, a web development company, and a website development company should say who designs, who builds, and who supports the site.",
    category: "Website",
    coverImage: "/images/insights/team-meeting.jpg",
    publishedAt: "2026-12-11T15:20:00.000Z",
    blocks: [
      paragraph(
        "A web design company is hired for the look and the structure of the site. A web development company is hired to build it. A website development company, a web development agency, and a firm offering web development services often do both. The name matters less than the written scope.",
      ),
      heading("Web design company"),
      paragraph(
        "Ask a web design company whether the work ends as a design, or as a live site. Ask how many pages are included, whether the site is built for phones, and who writes the text.",
      ),
      heading("Web development company and website development company"),
      paragraph(
        "A web development company or a website development company should name the pages, the forms, and any shop or booking process. Ask where the site will be hosted, who registers the domain, and how changes are made later.",
      ),
      heading("Web development agency and web development services"),
      paragraph(
        "A web development agency may also offer ads, search, or apps. That is useful when those are part of the requirements. It is less useful when the website itself is passed to a partner you never meet. Ask who builds the site.",
      ),
      heading("Web development services worth naming"),
      bullets([
        "Website design and the page structure.",
        "Website development, including forms and the next action.",
        "Ecommerce website development, when the site must sell.",
        "Hosting, the domain, and maintenance.",
        "Search setup, so the new site can be found.",
      ]),
      rich([
        "Skytech Ghana offers website development with hosting, the domain, search setup, and support in the same package. See the ",
        website,
        ".",
      ]),
    ],
  }),
  note({
    slug: "ecommerce-website-development",
    title: "Ecommerce website development",
    excerpt:
      "Ecommerce website development builds a shop that can show the product, take the payment, and confirm the order.",
    category: "Website",
    coverImage: "/images/insights/checkout.jpg",
    publishedAt: "2026-12-11T15:00:00.000Z",
    blocks: [
      paragraph(
        "Ecommerce website development is the building of a site that sells. An ecommerce website has to hold the product, the price, the choice, the payment, and the confirmation. That is a larger build than a page that only collects a question.",
      ),
      heading("What an ecommerce website needs"),
      bullets([
        "Products or services the customer can understand without a chat.",
        "A way to choose, such as size, date, room, or quantity.",
        "A payment or booking process that tells the customer it worked.",
        "A record the business can see, so the order is not only a message.",
        "Pages that work on a phone, where many orders start.",
      ]),
      heading("Shop, booking, or enquiry"),
      paragraph(
        "Not every business needs a full shop on day one. If the customer only needs to ask a question, a clear enquiry page is enough. If they need to reserve a time or a room, the page needs booking. If they need to pay for a product, the page needs ecommerce.",
      ),
      heading("Ecommerce website development and the offer"),
      paragraph(
        "Skytech Ghana has a separate website package for ecommerce or booking. It includes software, hosting, the domain, basic search setup, and maintenance. The price is on the pricing page, because a shop website is a larger project than a simpler site.",
      ),
      rich([
        "See the ",
        website,
        " and the ",
        offers,
        ". Related: ",
        { label: "a shop page is a different build", href: "/insights/a-shop-page-is-a-different-build" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "responsive-web-design",
    title: "Responsive web design",
    excerpt:
      "Responsive web design means one website that can be read and used on a phone, a tablet, and a computer.",
    category: "Website",
    coverImage: "/images/insights/devices.jpg",
    publishedAt: "2026-12-11T14:40:00.000Z",
    blocks: [
      paragraph(
        "Responsive web design means building one website that adapts to the screen. The same pages should be readable on a phone and on a computer, without a separate mobile site that falls out of date.",
      ),
      heading("What responsive means on a real visit"),
      bullets([
        "Text stays large enough to read without pinching.",
        "Buttons and links are large enough to tap.",
        "Photos fit the screen and do not push the main information out of view.",
        "The menu can be opened and closed on a small screen.",
        "The form, the call button, or the payment still works on a phone.",
      ]),
      heading("Why it matters for web design"),
      paragraph(
        "Many visits start on a phone. A website that only looks finished on a wide screen loses the visitor before the service is read. Responsive web design is part of the build, not a later extra.",
      ),
      heading("A check before launch"),
      paragraph(
        "Open the site on a phone. Read the first screen. Take the next action. If you have to zoom, or if the button sits under another element, the layout is not finished.",
      ),
      rich([
        "The ",
        website,
        " is built to be used on a phone. Related: ",
        { label: "web design and website design", href: "/insights/web-design-and-website-design" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "how-to-build-a-website",
    title: "How to build a website",
    excerpt:
      "To build a website, decide what a visitor should be able to do, then plan the pages, the domain, hosting, and how the site will be kept up to date.",
    category: "Website",
    coverImage: "/images/insights/wireframe.jpg",
    publishedAt: "2026-12-11T14:20:00.000Z",
    blocks: [
      paragraph(
        "How to build a website starts with the purpose, not the template. Decide whether the visitor should enquire, book, or pay. That decision picks the pages and whether you need a simple site, a fuller business site, or a shop.",
      ),
      heading("Steps to build a website"),
      bullets([
        "Describe the service in one sentence, and the action the visitor should take.",
        "List the pages: home, the service, about, contact, and any shop or booking page.",
        "Choose a domain, and decide who will host the site.",
        "Write the pages in plain language, with photos that show the real service.",
        "Build the layout so it works on a phone.",
        "Add the form, the booking, or the payment, and test it.",
        "Add search setup, using the words a customer would type.",
        "Launch, then keep the site current.",
      ]),
      heading("Build it yourself, or have it built"),
      paragraph(
        "You can build a website on a website builder if the site is small and someone will maintain it. You can have it built if you want the pages, hosting, the domain, and support handled together. Either way, the domain and the hosting have to be in place before customers can use it.",
      ),
      heading("What to prepare"),
      paragraph(
        "Prepare the business name, the services, the areas you serve, photos you have the right to use, and the phone or email that should receive enquiries. A build waits when those facts are still undecided.",
      ),
      rich([
        "If you want the site built, start with the ",
        website,
        ". Related: ",
        { label: "how much a website costs", href: "/insights/how-much-does-it-cost-to-build-a-website-in-ghana" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "what-a-web-developer-does",
    title: "What a web developer does",
    excerpt:
      "A web developer builds the site so it works. Front end developers, backend developers, and UI developers each handle a different part of that work.",
    category: "Website",
    coverImage: "/images/insights/developer-focus.jpg",
    publishedAt: "2026-12-11T14:00:00.000Z",
    blocks: [
      paragraph(
        "A web developer builds websites and web applications. The work includes the pages people see, the behaviour in the browser, and, when needed, the server that stores an order, a booking, or an account.",
      ),
      heading("Front end developer"),
      paragraph(
        "A front end developer, also called a front end web developer, builds what the visitor sees and uses: layout, buttons, forms, and the way the page responds on a phone. This work sits close to web design.",
      ),
      heading("Backend developer"),
      paragraph(
        "A backend developer builds the part the visitor does not see: saving an order, checking a booking, sending a confirmation, or reading from a list the team uses. A simple brochure site needs less of this. A shop or an account area needs more.",
      ),
      heading("UI developer and UI UX developer"),
      paragraph(
        "A UI developer turns the interface into working screens. A UI UX developer also cares about the path the visitor takes: whether the next action is obvious, and whether the form asks only what is needed.",
      ),
      heading("Web developer and web designer"),
      paragraph(
        "A web designer plans the page. A web developer makes it work. On a small business site, one team may do both. Ask who is responsible for the live page, not only the design.",
      ),
      heading("Freelance web developer"),
      paragraph(
        "A freelance web developer can build a site directly for the business. Ask the same questions you would ask a company: live examples, what is included, who hosts the site, and who fixes it later.",
      ),
      rich([
        "For a business website, the useful result is a page that works. See the ",
        website,
        ". Related: ",
        { label: "web development and website development", href: "/insights/web-development-and-website-development" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "web-application-development",
    title: "Web application development",
    excerpt:
      "Web application development builds a site that does a job: an account, a booking, a payment, or a list the business works from.",
    category: "Website",
    coverImage: "/images/insights/dashboard.jpg",
    publishedAt: "2026-12-11T13:40:00.000Z",
    blocks: [
      paragraph(
        "Web application development builds software that runs in the browser and does more than present pages. A customer may sign in, book, pay, or check a status. The team may see the same record.",
      ),
      heading("Website or web application"),
      paragraph(
        "A website explains the service and collects an enquiry, a booking, or a payment. A web application keeps working after that first action: accounts, repeated payments, or a status the customer opens again. Start with the website when the visit only needs to finish once.",
      ),
      heading("Python web development"),
      paragraph(
        "Python web development is one way applications are built, often with a framework on the server. Other projects use JavaScript on the server and in the browser. The language matters less to the business than whether the application does the job and can be maintained.",
      ),
      heading("When a web application is the right brief"),
      bullets([
        "Customers come back to pay, book, or check progress.",
        "The team needs one list, not a set of chats.",
        "The rules are specific: availability, accounts, or approvals.",
        "A normal website form cannot hold the process.",
      ]),
      paragraph(
        "A larger application is quoted after the requirements are clear, because the screens and the rules change the work. Describe the action the customer repeats, and the information the team must see.",
      ),
      rich([
        "If the need is a business website first, see the ",
        website,
        ". Related: ",
        { label: "what a web developer does", href: "/insights/what-a-web-developer-does" },
        ".",
      ]),
    ],
  }),
  note({
    slug: "website-builder",
    title: "Website builder",
    excerpt:
      "A website builder lets you publish pages from templates. It fits a small site when someone will keep it current.",
    category: "Website",
    coverImage: "/images/insights/ui-blocks.jpg",
    publishedAt: "2026-12-11T13:20:00.000Z",
    blocks: [
      paragraph(
        "A website builder is a tool for publishing a site from templates, usually without writing the software. You choose a layout, add text and photos, and connect a domain. The builder hosts the pages while the plan is paid.",
      ),
      heading("What a website builder is good for"),
      paragraph(
        "A website builder is good for a small site, a temporary page, or a business that has someone who is willing to edit it. It is less suitable when the page must follow a specific sales or booking process, or when nobody will own the updates.",
      ),
      heading("Costs that sit beside the builder"),
      bullets([
        "The plan, often monthly or yearly.",
        "The domain, if it is not included.",
        "Paid templates, apps, or a shop feature.",
        "The time to write and update the pages.",
      ]),
      heading("Website builder or web design"),
      paragraph(
        "Web design starts from the service and the next action. A website builder starts from a template. Both can produce a live page. The difference shows up when the template cannot take the booking, or when the pages are never updated.",
      ),
      rich([
        "Compare this with ",
        { label: "the top 5 website builders", href: "/insights/top-5-website-builders" },
        ", or see the ",
        website,
        " if you want the site built.",
      ]),
    ],
  }),
  note({
    slug: "web-design-courses",
    title: "Web design courses and what a web developer learns",
    excerpt:
      "Web design courses usually cover layout, pages, and how a site is built. A web developer salary depends on the role, the experience, and whether the work is employed or freelance.",
    category: "Website",
    coverImage: "/images/insights/learning.jpg",
    publishedAt: "2026-12-11T13:00:00.000Z",
    blocks: [
      paragraph(
        "Web design courses are searched for by people who want to design sites, and by business owners who want to understand the work before they hire. A useful course covers more than colour. It covers the page, the phone layout, and how the site goes live.",
      ),
      heading("What web design courses usually teach"),
      bullets([
        "Layout, type, and how a page is read.",
        "Website design for a phone and a computer.",
        "The basics of web programming: structure, style, and behaviour in the browser.",
        "How a domain and hosting put the site on the internet.",
        "Forms, and sometimes the start of a shop page.",
      ]),
      heading("From a course to the work"),
      paragraph(
        "A front end developer course leans toward the screens people use. A backend course leans toward data, accounts, and the server. A UI course leans toward the interface. Most business websites need a mix, plus writing and support after launch.",
      ),
      heading("Web developer salary"),
      paragraph(
        "A web developer salary is not one figure. It changes with the role, the experience, the city, and whether the person is employed or working as a freelance web developer. Front end, backend, and UI roles are paid differently. A quote for a website is also different from a salary: the quote is for the site, the hosting, and the support, not for a month of employment.",
      ),
      heading("If you are hiring, rather than learning"),
      paragraph(
        "A course certificate is not the same as a live site. Ask to open work the person or the company has already published, and ask who maintains it.",
      ),
      rich([
        "If you need the site built rather than a course, see the ",
        website,
        ". Related: ",
        { label: "what a web developer does", href: "/insights/what-a-web-developer-does" },
        ".",
      ]),
    ],
  }),
];
