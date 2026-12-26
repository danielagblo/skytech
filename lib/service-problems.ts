import type { LEAD_SERVICES } from "@/lib/crm-options";

export type ServiceProblem = {
  slug: string;
  problem: string;
  fixes: readonly string[];
};

export type ServiceProblemSet = {
  title: string;
  problems: readonly ServiceProblem[];
};

export const SERVICE_PROBLEMS: Record<(typeof LEAD_SERVICES)[number], ServiceProblemSet> = {
  "Website + SEO": {
    title: "Website (Design, Redesign & Optimization)",
    problems: [
      {
        slug: "website-not-bringing-paying-customers",
        problem: "You have a website, but it doesn't bring paying customers.",
        fixes: [
          "We rewrite your top headline so visitors immediately see what you sell and how to buy within 5 seconds.",
          "We add one-tap WhatsApp and call buttons on every page so buyers reach you effortlessly.",
          "We showcase real customer reviews, photos of your work, and clear pricing to build instant trust.",
          "We connect your website to your Google Business Profile so local buyers find you easily.",
        ],
      },
      {
        slug: "no-website-for-your-business",
        problem: "You're losing money because you don't have a website for your business.",
        fixes: [
          "We build a clean, mobile-friendly website that gives your brand instant credibility 24/7.",
          "We showcase all your products, services, prices, and FAQs in one easy-to-share link.",
          "We register your domain name and hosting under your own account so you own 100% of your asset.",
          "We set up inquiry forms and direct chat buttons so social media visitors convert into real leads.",
        ],
      },
      {
        slug: "website-slow-on-phones",
        problem: "You have a website, but it functions poorly on phones and loads slowly.",
        fixes: [
          "We compress heavy images and clean up bloated code so pages open fast even on mobile data.",
          "We fix broken buttons, glitchy forms, and overlapping layouts across all phone screen sizes.",
          "We install and activate SSL security (https://) to remove scary \"Not Secure\" browser warnings.",
          "We update outdated plugins and themes so your site runs smoothly without crashing.",
        ],
      },
      {
        slug: "website-does-not-take-payments",
        problem: "You're not making money because your website doesn't receive payments.",
        fixes: [
          "We integrate local payment gateways so customers pay directly using Mobile Money (MTN, Telecel, AT) or bank cards.",
          "We replace manual MoMo transfers and screenshot DMs with a smooth, 2-step online checkout.",
          "We set up automatic digital receipts and instant order notifications for you and your buyer.",
          "We clearly display delivery timelines and refund/support details so customers feel safe paying upfront.",
        ],
      },
    ],
  },
  SEO: {
    title: "SEO (Search Engine Optimization)",
    problems: [
      {
        slug: "competitors-rank-first-on-google",
        problem: "Customers search Google for what you sell, but your competitors show up first.",
        fixes: [
          "We find the exact words and phrases your paying customers type into Google.",
          "We rewrite your page titles, headings, and descriptions so Google understands what you offer.",
          "We fix technical issues that stop Google from properly reading and ranking your pages.",
          "We build trusted links and mentions so Google views your business as the top authority.",
        ],
      },
      {
        slug: "leads-stop-when-ads-stop",
        problem: "You spend money on ads every month, and the moment you stop paying, new leads dry up.",
        fixes: [
          "We create helpful, lasting service and product pages that keep bringing visitors for years.",
          "We publish answers to common customer questions so people discover you organically.",
          "We strengthen your core pages so they hold top rankings without daily ad spend.",
          "We track which search terms bring real inquiries so your organic traffic compounds every month.",
        ],
      },
      {
        slug: "local-customers-cannot-find-you",
        problem: "People in your area don't even know your business exists nearby.",
        fixes: [
          "We set up, verify, and fully optimize your Google Business Profile for Google Maps and Search.",
          "We target neighborhood and city-specific searches (like Accra, East Legon, Tema, Kumasi, etc.).",
          "We help you collect and showcase real 5-star reviews from local customers.",
          "We keep your hours, location pin, photos, and one-tap call/WhatsApp links updated.",
        ],
      },
      {
        slug: "visitors-not-ready-to-buy",
        problem: "Your website gets random visitors who aren't actually looking to buy.",
        fixes: [
          "We remove broad, useless keywords that attract window shoppers instead of buyers.",
          "We target high-intent searches from people ready to book, order, or request a quote today.",
          "We match each page to a specific buyer need with clear pricing and next steps.",
          "We track real leads and sales—not just empty clicks—so you see actual return on investment.",
        ],
      },
    ],
  },
  "Virtual tour website": {
    title: "Virtual Tour Website (360° Interactive Experience)",
    problems: [
      {
        slug: "photos-do-not-show-the-space",
        problem: "Flat photos don't show how clean, spacious, or impressive your place truly is.",
        fixes: [
          "We capture crystal-clear, high-resolution 360° panoramic views of your entire space.",
          "We connect rooms smoothly so visitors can \"walk\" from the entrance to every corner effortlessly.",
          "We add interactive hotspots that highlight key features, amenities, and measurements.",
          "We make the tour load fast and work smoothly on phones, tablets, and computers.",
        ],
      },
      {
        slug: "remote-clients-cannot-inspect",
        problem: "Out-of-town or diaspora clients hesitate to pay or book because they can't inspect in person.",
        fixes: [
          "We give remote buyers a 24/7 open house they can explore from anywhere in the world.",
          "We embed clickable info tags, floor plans, and video notes to answer remote questions upfront.",
          "We place direct \"Book Now\" or \"Pay Deposit\" buttons right inside the virtual tour.",
          "We provide a shareable link you can send straight to diaspora clients or families on WhatsApp.",
        ],
      },
      {
        slug: "unserious-visitors-waste-time",
        problem: "You waste hours showing unserious visitors around who were never going to buy.",
        fixes: [
          "We let prospects inspect your space online first so only genuinely interested people book physical visits.",
          "We display clear pricing, availability, and requirements right alongside the tour.",
          "We add a quick pre-qualification booking form so you know their budget and timeline before meeting.",
          "We save your sales team hours of repetitive walkthroughs every single week.",
        ],
      },
      {
        slug: "website-looks-like-competitors",
        problem: "Your website looks like every other competitor's instead of giving customers an unforgettable experience.",
        fixes: [
          "We embed the interactive 360° tour directly onto your homepage and key service pages.",
          "We brand the tour interface with your logo, colors, and direct contact buttons.",
          "We create shareable preview clips for Instagram, TikTok, and WhatsApp to draw people onto your site.",
          "We position your brand as modern, transparent, and trustworthy from the very first click.",
        ],
      },
    ],
  },
  "Customers management software (CRM)": {
    title: "CRM (Customer Relationship Management)",
    problems: [
      {
        slug: "customers-scattered-across-chats",
        problem: "Customer contacts and inquiries are scattered across WhatsApp chats, notebooks, and staff phones.",
        fixes: [
          "We connect your website forms, WhatsApp, and social inquiries into one central customer database.",
          "We automatically create a clean contact profile the moment someone messages or calls.",
          "We organize leads by stage (New Inquiry, Quote Sent, Paid, Repeat Buyer) so nothing gets messy.",
          "We give you one searchable dashboard accessible from your phone or laptop anytime.",
        ],
      },
      {
        slug: "missed-follow-ups-on-quotes",
        problem: "You forget to follow up on quotes and warm leads—so those sales go to faster competitors.",
        fixes: [
          "We set up automatic reminders alerting your team whenever a lead hasn't been contacted.",
          "We send polite, automated follow-up messages via WhatsApp or email to unpaid quotes.",
          "We highlight hot leads who recently opened your quote or revisited your website.",
          "We give your team ready-to-send message templates so following up takes one click.",
        ],
      },
      {
        slug: "cannot-track-who-has-paid",
        problem: "You lose track of who has paid, who owes a balance, and what each customer bought before.",
        fixes: [
          "We log every invoice, deposit, balance due, and past order under each customer's name.",
          "We send automated payment reminders before due dates so you collect money faster.",
          "We show you at a glance who your top spenders are and what they usually buy.",
          "We make it easy to send tailored reorder reminders or VIP offers based on past purchases.",
        ],
      },
      {
        slug: "salesperson-leaves-with-customers",
        problem: "When a salesperson leaves, they walk away with your customer relationships and chat history.",
        fixes: [
          "We store all customer numbers, notes, and deal history inside your company-owned system.",
          "We control staff permissions so team members can work leads without exporting your entire list.",
          "We keep a full timeline of every call, message, and quote so a new staff member can pick up smoothly.",
          "We give you clear daily reports on each salesperson's calls, follow-ups, and closed deals.",
        ],
      },
    ],
  },
  "Mobile App": {
    title: "Mobile App (iOS & Android)",
    problems: [
      {
        slug: "customers-buy-once-and-forget",
        problem: "Customers buy once, forget your website name, and never come back.",
        fixes: [
          "We put your branded icon right on your customers' iPhone and Android home screens.",
          "We build in simple loyalty points, cashback, or repeat-buyer perks that reward coming back.",
          "We save their delivery address and preferences so reordering takes under 10 seconds.",
          "We make sharing referral codes with friends effortless inside the app.",
        ],
      },
      {
        slug: "social-posts-get-buried",
        problem: "Your social media posts get buried by algorithms, so loyal customers miss your promos.",
        fixes: [
          "We set up instant push notifications that appear directly on your customers' lock screens.",
          "We let you send targeted alerts for flash sales, new arrivals, or back-in-stock items for free.",
          "We remind customers automatically when they leave items in their cart or are due for a repeat order.",
          "We give you a direct communication channel you own—no algorithm blocking your reach.",
        ],
      },
      {
        slug: "phone-browser-feels-slow",
        problem: "Ordering, booking, or checking account updates on a browser feels slow and clunky on a phone.",
        fixes: [
          "We design a clean, thumb-friendly mobile interface built specifically for fast phone use.",
          "We integrate smooth in-app Mobile Money (MTN, Telecel, AT) and card payments.",
          "We add live order tracking, booking calendars, and instant digital receipts inside the app.",
          "We keep key account info and saved items accessible even when mobile data is slow.",
        ],
      },
      {
        slug: "competitors-look-more-established",
        problem: "Competitors with sleek apps feel more established and convenient than your business.",
        fixes: [
          "We design and publish your custom app on both the Apple App Store and Google Play Store.",
          "We match your exact brand colors, logo, and tone so your business looks big-league and credible.",
          "We provide QR codes and smart links so customers in your shop or on social media download in one tap.",
          "We handle updates and maintenance so your app stays fast and reliable on new phones.",
        ],
      },
    ],
  },
};
