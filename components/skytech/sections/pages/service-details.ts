export type ServiceBlock = { title: string; body: string };
export type ServiceFaq = { question: string; answer: string };

export type ServiceDetail = {
  slug: string;
  kicker: string;
  title: string;
  lead: string;
  whyTitle: string;
  why: string[];
  includes: ServiceBlock[];
  expect: ServiceBlock[];
  faqs: ServiceFaq[];
  menuId?: "website" | "seo" | "tour" | "crm";
  offerHeading: string;
  media?: { kind: "video" | "image"; src: string; alt: string; fit?: "cover" | "contain" };
  metaTitle: string;
  metaDescription: string;
  jsonLd: {
    name: string;
    serviceType: string;
    description: string;
    offer?: { price: string; description: string };
  };
};

export const serviceDetails: ServiceDetail[] = [
  {
    slug: "website",
    kicker: "Website",
    title: "A website that can take the next step.",
    lead: "A customer is ready to ask, book, or pay. If your page cannot take that step, they wait in a chat, or they buy from the business that can. Your website has to be the place they finish.",
    whyTitle: "The site is the place the sale happens.",
    why: [
      "People already look you up before they call. If the page only shows a logo and a phone number, they leave and try the business that lets them finish the step.",
      "The offer includes the software, hosting, the domain, search on the page, and maintenance. The lines on the page are the lines on the invoice, and someone in Accra still answers after launch.",
    ],
    includes: [
      {
        title: "We put the next step on the page",
        body: "They came to ask, book, or pay. That step sits on the website, so they do not have to start a new chat to finish.",
      },
      {
        title: "We keep the name and the hosting together",
        body: "The domain and the place the site lives are in the same offer. You are not handed between three suppliers when something breaks.",
      },
      {
        title: "We write the pages for the words they type",
        body: "A new website does not show up because it launched. The pages answer what a customer types. That is the start of being found.",
      },
      {
        title: "We stay after the invoice",
        body: "Maintenance is a line on the offer, not a favour. Updates, and the person who answers, stay with Skytech Ghana.",
      },
    ],
    expect: [
      {
        title: "Basic, when the page needs to exist",
        body: "GH₵3,500. Software, hosting, domain, a first pass of search, and maintenance. Enough for a business that needs a clear page and a way to be contacted.",
      },
      {
        title: "Standard, where most businesses start",
        body: "GH₵8,399. The same lines, with more room in the build, hosting, search, and care. This is the website and SEO offer most clients take.",
      },
      {
        title: "Ecommerce or booking",
        body: "GH₵14,755. For a shop or a page that takes the booking. The customer can choose and pay, or reserve, without a separate conversation.",
      },
    ],
    faqs: [
      {
        question: "What am I actually paying for on the website?",
        answer:
          "Software, hosting, the domain, search on the page, and maintenance. The lines on the offers above are the lines on the invoice. Nothing extra is added after you have said yes.",
      },
      {
        question: "Can customers still reach me on WhatsApp?",
        answer:
          "Yes. WhatsApp stays. The website is where they see the price and take the step, so you are not typing the same answer in every chat.",
      },
      {
        question: "Who looks after the website after it is live?",
        answer:
          "Skytech Ghana. Hosting, the domain, and the person who answers stay in one place. Launch week is not the end of the website.",
      },
      {
        question: "What if the website needs a shop or bookings later?",
        answer:
          "Start with the page that matches the sale you have now. A shop or a booking page is GH₵14,755 when the customer needs to choose and pay on the site.",
      },
    ],
    menuId: "website",
    offerHeading: "The website offers",
    metaTitle: "Website development | Skytech Ghana",
    metaDescription:
      "Skytech Ghana builds websites in Accra that take the enquiry, the booking, or the payment. Offers at GH₵3,500, GH₵8,399, and GH₵14,755, with hosting, domain, search, and maintenance.",
    jsonLd: {
      name: "Website development",
      serviceType: "Website development",
      description:
        "Websites in Accra where a customer can ask, book, or pay. Hosting, domain, search, and maintenance stay with Skytech Ghana.",
      offer: { price: "8399", description: "Standard website offer" },
    },
  },
  {
    slug: "seo",
    kicker: "SEO",
    title: "Be the business they find when they search.",
    lead: "Someone searches for what you sell, or the service you offer. They open one of the first businesses they see. If that is not you, they buy from the business they did open. Your page has to be that result, and it has to let them enquire, book, or pay.",
    whyTitle: "The step, in order.",
    why: [
      "A real estate agency is a clear example. A buyer types “3 bedroom house for sale in East Legon”. If that agency’s listing is the page they open, they can ask for the viewing there. If that listing is not one of the first results, the buyer books someone else. A clinic, a shop, or a hotel is the same step: the search, then your page, then the ask, the booking, or the payment.",
    ],
    includes: [
      {
        title: "We use the words they already type",
        body: "They are not searching your business name. They type what they want to buy, or the service they need. We find those words and put your page where that search can open it.",
      },
      {
        title: "We show the thing and the price",
        body: "They paid the other business because that page showed what was for sale and what it cost. Each offer gets its own page, with the price and a way to ask, book, or pay.",
      },
      {
        title: "We put you where they are looking",
        body: "They also search the place. We put you on those searches and on the map, so someone nearby can open you instead of the business they found first.",
      },
      {
        title: "We stop the page from losing them",
        body: "They found you, then the page was slow or the next step was broken, so they went back and paid someone else. We fix that path so they can finish.",
      },
    ],
    expect: [
      {
        title: "No promise of the number-one spot",
        body: "Search is earned. We will not promise the first result, for “houses for sale in Accra” or for any other search. We will tell you which pages to fix, which words to answer, and what the last two weeks changed.",
      },
      {
        title: "Ads stop. The page should not.",
        body: "A boosted post stops when the budget stops. Search is how the same page stays findable. The ad should still open a page that can take the call, the booking, or the payment. For the agency, that page is the listing.",
      },
      {
        title: "It keeps going after launch",
        body: "What people search for keeps moving. A single setup week does not keep you found. The work is billed each month. The prices are on the offers below.",
      },
    ],
    faqs: [
      {
        question: "How long before search changes anything?",
        answer:
          "We do not name a date. It usually takes months of steady work before a business feels it. The agency does not appear for “houses for sale in East Legon” because the site launched. You see what moved at each review.",
      },
      {
        question: "Can you guarantee the first result on Google?",
        answer:
          "No. A guarantee of the first spot is a trick, whether the search is “houses for sale in Accra” or the thing you sell. We work the words, the pages, and the local listing so the business earns a place on the list.",
      },
      {
        question: "Do I still need SEO if I run ads?",
        answer:
          "Yes, if you want customers after the ad budget pauses. An agency can boost a unit and still be invisible the week the boost ends. The click still has to land on a page that can take the enquiry.",
      },
      {
        question: "Why is my site not showing up?",
        answer:
          "Usually the site is new, the pages do not answer the search, the site is slow, or someone else has been publishing longer. An agency often has every unit on one page that says “we sell property”. We start by looking at which of those is true.",
      },
      {
        question: "What does local search change?",
        answer:
          "It is how a person finds a business near them, including the map. For an agency, that is the neighbourhood the buyer named. We work those words and the listing so the page says where you are.",
      },
      {
        question: "How much does SEO cost?",
        answer:
          "From GH₵1,500 a month. Most businesses pay GH₵3,500 a month. The lines are on the offers above.",
      },
    ],
    menuId: "seo",
    offerHeading: "The SEO plans",
    metaTitle: "SEO | Skytech Ghana",
    metaDescription:
      "SEO from Skytech Ghana. People already searching find your page, then ask, book, or pay. From GH₵1,500 a month.",
    jsonLd: {
      name: "SEO",
      serviceType: "Search engine optimization",
      description:
        "Monthly SEO: the words customers type, the page that answers, and the step to ask, book, or pay.",
      offer: { price: "3500", description: "Most SEO plans, per month" },
    },
  },
  {
    slug: "virtual-tour",
    kicker: "Virtual tour",
    title: "Let them walk the room before they pay.",
    lead: "A guest who cannot walk the room books the place that lets them. Skytech Ghana’s virtual tour lets them move through the space before they pay the deposit.",
    whyTitle: "A photo set still leaves the guest guessing.",
    why: [
      "Hotels, apartments, Airbnb stays, event centres, and property all lose bookings to the place a guest could understand before they travelled. A gallery shows corners. A tour lets them move.",
      "The tour is embedded on the website, so the walk happens on your page, next to the price and the way to book. One space starts at GH₵8,799. A larger property is priced with the brief.",
    ],
    includes: [
      {
        title: "We let them walk the room",
        body: "One space is a room or suite. A property is a path through several rooms. A collection lists tours across more than one property.",
      },
      {
        title: "We put the tour on your website",
        body: "The walk sits on your page, next to the price and the way to book. The guest does not leave for a file they cannot find again.",
      },
      {
        title: "We host it for the year",
        body: "A property tour includes hosting for the year, so the walk does not disappear the month after launch.",
      },
      {
        title: "We build it for places people book",
        body: "Hotels, apartments, event spaces, and property. If they decide before they arrive, the tour is the visit they can make from the phone.",
      },
    ],
    expect: [
      {
        title: "The deposit happens after they have seen it",
        body: "The tour does not replace the booking. It removes the reason they book the other place: they could not tell what your space was like.",
      },
      {
        title: "A larger site is a brief, not a guess",
        body: "One space has a price. Several rooms, or tours across properties, depend on how much there is to walk. We price that with you before the build.",
      },
    ],
    faqs: [
      {
        question: "What does GH₵8,799 cover on a tour?",
        answer:
          "One space they can walk, placed on your website. A whole property, or tours across more than one property, is priced with the brief before the build.",
      },
      {
        question: "Who needs a virtual tour?",
        answer:
          "A hotel, an apartment, an event space, or a property, when the customer decides before they arrive. A photo set still leaves them guessing.",
      },
      {
        question: "Does the guest leave my site to walk the room?",
        answer:
          "No. The tour sits on your page, next to the price and the way to book. They do not go looking for a file.",
      },
      {
        question: "Does the tour stay up after launch?",
        answer:
          "A property tour includes hosting for the year, so the walk does not disappear the month after it goes live.",
      },
    ],
    menuId: "tour",
    offerHeading: "The virtual tour offers",
    media: {
      kind: "video",
      src: "/videos/virtual-tour.mp4",
      alt: "A walk through a property before you book",
    },
    metaTitle: "Virtual tour | Skytech Ghana",
    metaDescription:
      "Virtual tours from Skytech Ghana in Accra for hotels, apartments, Airbnb, event centres, and property. A guest walks the room before the deposit. One space is GH₵8,799.",
    jsonLd: {
      name: "Virtual tour",
      serviceType: "Virtual tour",
      description:
        "A walkable tour of a room or property, embedded on the website, for hospitality and real estate in Ghana.",
      offer: { price: "8799", description: "One space" },
    },
  },
  {
    slug: "crm",
    kicker: "CRM",
    title: "Every customer, in one place.",
    lead: "A CRM is the software that manages your customers. It keeps who they are, what they asked for, whether they have paid, and who should call them next. Skytech CRM puts that in one place, so the sale does not die in a chat.",
    whyTitle: "The sale should not depend on who remembers.",
    why: [
      "A CRM manages the customers you already have. Without it, the name, the request, and the payment sit in different chats, and the next call depends on memory.",
      "Skytech CRM keeps those four things together: who they are, what they asked for, whether they have paid, and who should call next. GH₵200 a month, or GH₵2,400 for the year.",
    ],
    includes: [
      {
        title: "We keep every customer on one list",
        body: "A CRM holds the people who already asked, booked, or paid. Skytech CRM keeps that list in one place, so the team is not searching personal chats.",
      },
      {
        title: "We keep the request with the name",
        body: "The software stores what they asked for next to who they are. The next person who replies already knows the product, or the service, they wanted.",
      },
      {
        title: "We show who has paid",
        body: "You can see who has paid and who has not. The follow-up goes to the open sales, not to whoever someone happens to remember.",
      },
      {
        title: "We tell the team who to call next",
        body: "A CRM is also the next step. Skytech CRM keeps that step and a reminder after the first conversation, and more than one person can work the same list.",
      },
    ],
    expect: [
      {
        title: "One price, paid monthly or for the year",
        body: "GH₵200 a month, or GH₵2,400 for the year. That is the list, the request, the payment, and the reminder. The offers differ by how the team uses the software.",
      },
      {
        title: "You still talk to the customer",
        body: "The CRM does not replace the call or the chat. It is where the name, the request, and the next step stay after that conversation ends.",
      },
    ],
    faqs: [
      {
        question: "What does a CRM do?",
        answer:
          "It manages your customers in one place: who they are, what they asked for, whether they have paid, and who should follow up. Without that software, the same facts stay in chats and on personal phones.",
      },
      {
        question: "How does Skytech CRM solve that?",
        answer:
          "It puts the name, the request, and the payment on one list, with a reminder for the next call. The team can share that list. It is GH₵200 a month, or GH₵2,400 for the year. The lines are on the offers above.",
      },
      {
        question: "Is this the same as WhatsApp?",
        answer:
          "No. WhatsApp is where the message arrives. Skytech CRM is the record after that chat is gone, so the team can see the customer and the next step without asking who remembers.",
      },
      {
        question: "Can more than one person use it?",
        answer:
          "Yes. The team shares one list, so the follow-up does not live on one phone. The price stays GH₵200 a month.",
      },
    ],
    menuId: "crm",
    offerHeading: "The CRM offers",
    media: {
      kind: "image",
      src: "/images/skytech-crm-box.png",
      alt: "Skytech CRM software box",
      fit: "contain",
    },
    metaTitle: "CRM | Skytech Ghana",
    metaDescription:
      "Skytech CRM keeps who the customer is, what they asked for, whether they have paid, and who should call next. GH₵200 a month, or GH₵2,400 for the year.",
    jsonLd: {
      name: "Customer management software",
      serviceType: "CRM",
      description:
        "Customer management software: the name, the request, whether they have paid, and who should call next.",
      offer: { price: "200", description: "CRM per month, or GH₵2,400 for the year" },
    },
  },
  {
    slug: "digital-consulting",
    kicker: "Digital consulting",
    title: "Decide what to build before the budget is gone.",
    lead: "Building everything at once is how the budget dies before the first sale. Skytech Ghana’s digital consulting tells you what to build now, and what can wait.",
    whyTitle: "The brief is the work that saves the build.",
    why: [
      "A business can need a website, search, ads, a tour, a CRM, or an app. Buying all of them in the first month usually means none of them is finished well enough to take a sale.",
      "Consulting is the conversation that orders the work. We look at what you sell, the step a customer should take, and which piece unlocks that step. The rest can wait until that piece is earning.",
    ],
    includes: [
      {
        title: "We start with the sale you want",
        body: "We start with the offer and the customer, not a list of tools. A hotel, a clinic, a shop, and a consultancy do not need the same first build.",
      },
      {
        title: "We say what to build now",
        body: "Usually one thing: the page that takes the booking, the search that makes that page findable, or the list that stops you losing the names you already paid for.",
      },
      {
        title: "We say what can wait",
        body: "An app, a tour, or a larger ad budget waits if the page cannot take the enquiry yet. We say that plainly.",
      },
      {
        title: "We put the work in order",
        body: "The next piece is chosen because the first one is working. Website, SEO, ads, virtual tour, and CRM stay available. They are not all the first invoice.",
      },
    ],
    expect: [
      {
        title: "You leave with a decision",
        body: "The point of the meeting is a clear first build and a list of what not to buy yet. It is not a slide full of options with no order.",
      },
      {
        title: "The price follows the brief",
        body: "Consulting itself is a conversation. The build that comes out of it uses the published offers: the website prices, the SEO plans, the tour, or the CRM.",
      },
    ],
    faqs: [
      {
        question: "Do I need consulting before I buy a website?",
        answer:
          "No, if you already know the page the customer must use. Consulting is for when everything feels urgent and the budget cannot carry all of it.",
      },
      {
        question: "Will consulting tell me to wait?",
        answer:
          "Yes, when buying it now would spend the budget before the first sale. The meeting ends with what to build first, and what can wait.",
      },
      {
        question: "Do I leave with a long report?",
        answer:
          "No. You leave with a decision: what to build now, what it is for, and what waits. The price of that build is the offer already on the site.",
      },
      {
        question: "How do I start the consulting?",
        answer:
          "Book a meeting. Say what you sell and how a customer pays you today. We will say what should be built first.",
      },
    ],
    offerHeading: "Start with the brief",
    metaTitle: "Digital consulting | Skytech Ghana",
    metaDescription:
      "Digital consulting from Skytech Ghana in Accra. We tell you what to build now, and what can wait, so the budget is not gone before the first sale.",
    jsonLd: {
      name: "Digital consulting",
      serviceType: "Digital consulting",
      description:
        "A brief for businesses in Ghana: what digital work to build now, and what can wait until the first sale is possible.",
    },
  },
  {
    slug: "digital-ads",
    kicker: "Digital ads",
    title: "Send the ad to a page that can take the sale.",
    lead: "Boosting a post and hoping is not a plan. Skytech Ghana’s digital ads only send people to a page that can take the call, the booking, or the payment.",
    whyTitle: "An ad is rented attention. The page has to keep it.",
    why: [
      "A boosted post can put the business in front of people for a few days. If the click opens a page with no offer and no way to book, you paid for a visit that could not become a customer.",
      "We plan the ad around the step you want: who should see it, what the offer is, and which page takes the enquiry. Search and the website stay in the picture, because the ad stops when the budget stops.",
    ],
    includes: [
      {
        title: "We choose who should see it",
        body: "The audience is people who can buy what you sell, or pay for the service you offer. A bigger number of views is not the goal.",
      },
      {
        title: "We say one offer clearly",
        body: "The ad carries one next step. A list of everything the business does is how a click turns into nothing.",
      },
      {
        title: "We send the click to a page that can finish",
        body: "The click lands on a page that can take the call, the booking, or the payment. If that page does not exist yet, the website comes before the ad spend.",
      },
      {
        title: "We watch whether they took the step",
        body: "We look at whether people asked, booked, or paid, not only whether the post was seen. A view that never enquires is a cost, not a result.",
      },
    ],
    expect: [
      {
        title: "Ads do not replace being findable",
        body: "When the budget pauses, the ad disappears. SEO is how the same offer stays on the list. The two can run together. They are not substitutes.",
      },
      {
        title: "The spend follows the brief",
        body: "We do not publish a single ad price, because the budget depends on who you need to reach and how long the offer runs. The meeting sets that before anything is boosted.",
      },
    ],
    faqs: [
      {
        question: "Why not just boost a post?",
        answer:
          "A boost with nowhere to pay buys attention and wastes it. The ad has to land on a page that can take the call, the booking, or the payment.",
      },
      {
        question: "Do I need a page before the ad runs?",
        answer:
          "Yes. If the click cannot finish the sale, the ad waits. Otherwise you pay for visits that cannot buy.",
      },
      {
        question: "Do the customers stay when I stop paying for ads?",
        answer:
          "No. The ad stops when the budget stops. That is why the page the ad opens has to be able to take the sale on its own.",
      },
      {
        question: "How do I start the ads?",
        answer:
          "Book a meeting with the offer you want people to take. We will say if the page is ready, and what the ad should ask them to do. There is no single ad price until that brief is clear.",
      },
    ],
    offerHeading: "Plan the ad before it runs",
    metaTitle: "Digital ads | Skytech Ghana",
    metaDescription:
      "Digital ads from Skytech Ghana in Accra. Campaigns only send people to a page that can take the call, the booking, or the payment.",
    jsonLd: {
      name: "Digital ads",
      serviceType: "Digital advertising",
      description:
        "Digital advertising for businesses in Ghana, pointed at a page that can take the enquiry, the booking, or the payment.",
    },
  },
];

export function serviceDetail(slug: string) {
  return serviceDetails.find((detail) => detail.slug === slug) ?? null;
}
