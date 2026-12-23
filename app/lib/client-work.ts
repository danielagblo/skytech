export type ClientWorkFaq = {
  question: string;
  answer: string;
};

export type ClientWorkSection = {
  title: string;
  body: string;
};

export type ClientWork = {
  slug: string;
  name: string;
  url: string;
  host: string;
  sector: string;
  location: string;
  image: string;
  imageAlt: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  summary: string[];
  siteShows: ClientWorkSection[];
  faqs: ClientWorkFaq[];
};

export const CLIENT_WORK: ClientWork[] = [
  {
    slug: "peter-edochie-legacy",
    name: "Peter Edochie Legacy",
    url: "https://peteedochielegacy.com/",
    host: "peteedochielegacy.com",
    sector: "Legacy platform",
    location: "King Dawie Publishing",
    image: "/images/work/peter-edochie-legacy.png",
    imageAlt: "Peter Edochie legacy website homepage",
    h1: "Peter Edochie legacy website",
    metaTitle: "Peter Edochie Legacy Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Peter Edochie legacy website for King Dawie Publishing: archive, autobiography, events, and mentorship.",
    lead: "Skytech Ghana built the Peter Edochie legacy website. It is the official digital home of Peter Edochie, published by King Dawie Publishing.",
    summary: [
      "The Peter Edochie legacy website gathers the archive, the autobiography, events, and the mentorship programme in one place. Visitors can read the story, look through the work, and take the next step the page asks for.",
      "The live site is at peteedochielegacy.com. This page records the website Skytech Ghana built for that work. It is a company page, not a blog post.",
    ],
    siteShows: [
      {
        title: "The man and the legacy",
        body: "The homepage opens on Peter Edochie and the line “A voice that taught a generation.” The site then leads into the life, the screen work, and the public honours listed on the platform.",
      },
      {
        title: "Book, events, and mentorship",
        body: "The Peter Edochie legacy website has separate paths for the autobiography, event registration, and the African Youth Mentorship Initiative. Pre-order, event registration, and mentorship applications are kept as separate actions.",
      },
      {
        title: "A place to pay tribute",
        body: "The live site currently asks visitors to share words and memories of Chief Pete Edochie. The platform is written as an archive of the life and the work.",
      },
    ],
    faqs: [
      {
        question: "Who built the Peter Edochie legacy website?",
        answer: "Skytech Ghana built the Peter Edochie legacy website. King Dawie Publishing publishes the platform.",
      },
      {
        question: "Where is the live Peter Edochie legacy website?",
        answer: "The live Peter Edochie legacy website is https://peteedochielegacy.com/.",
      },
      {
        question: "What does the Peter Edochie legacy website hold?",
        answer: "The Peter Edochie legacy website holds the archive, the autobiography, events, and the mentorship programme.",
      },
    ],
  },
  {
    slug: "atlas-rent-a-car",
    name: "Atlas Rent-A-Car",
    url: "https://www.atlasrent-a-car.com/",
    host: "atlasrent-a-car.com",
    sector: "Vehicle rental",
    location: "Accra, Takoradi, and Kumasi",
    image: "/images/work/atlas-rent-a-car.png",
    imageAlt: "Atlas Rent-A-Car website homepage",
    h1: "Atlas Rent-A-Car website",
    metaTitle: "Atlas Rent-A-Car Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Atlas Rent-A-Car website for luxury vehicle rentals and private mobility in Accra, Takoradi, and Kumasi.",
    lead: "Skytech Ghana built the Atlas Rent-A-Car website. The site presents luxury vehicle rentals and private mobility, with pick-up in Accra, Takoradi, and Kumasi.",
    summary: [
      "The Atlas Rent-A-Car website lets a visitor see the fleet, choose a pick-up city, and start a vehicle search. Home, Vehicles, About, Gallery, Blog, FAQs, and Contact sit in the main menu.",
      "The live site is at atlasrent-a-car.com. This page is the Skytech Ghana record of the Atlas Rent-A-Car website, kept apart from the blog.",
    ],
    siteShows: [
      {
        title: "Find a vehicle",
        body: "The Atlas Rent-A-Car website opens with a search for pick-up location, pick-up date, and vehicle class. The listed cities are Accra, Takoradi, and Kumasi.",
      },
      {
        title: "Fleet, gallery, and reservations",
        body: "Visitors can move from the homepage to Vehicles, Gallery, and Contact Us. The site also has a path for reservations and a 24/7 support line published on the contact block.",
      },
      {
        title: "About the company",
        body: "The About page on the Atlas Rent-A-Car website states that the company began operations in 2003. It describes private mobility, chauffeur service, and work with clients who need vehicles on the road.",
      },
    ],
    faqs: [
      {
        question: "Who built the Atlas Rent-A-Car website?",
        answer: "Skytech Ghana built the Atlas Rent-A-Car website.",
      },
      {
        question: "Where is the live Atlas Rent-A-Car website?",
        answer: "The live Atlas Rent-A-Car website is https://www.atlasrent-a-car.com/.",
      },
      {
        question: "What can a visitor do on the Atlas Rent-A-Car website?",
        answer: "A visitor can search vehicles by city and class, view the gallery, read the FAQs, and contact Atlas Rent-A-Car.",
      },
    ],
  },
  {
    slug: "cardinal-immersions",
    name: "Cardinal Immersions",
    url: "https://cardinalimmersions.com/",
    host: "cardinalimmersions.com",
    sector: "Experiential education",
    location: "Spintex Road, Accra",
    image: "/images/work/cardinal-immersions.png",
    imageAlt: "Cardinal Immersions website homepage",
    h1: "Cardinal Immersions website",
    metaTitle: "Cardinal Immersions Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Cardinal Immersions website for experiential education programmes, with pathways for learners, professionals, and institutions.",
    lead: "Skytech Ghana built the Cardinal Immersions website. The site presents experiential education for a changing world, with programmes for young learners, young adults, professionals, and institutions.",
    summary: [
      "The Cardinal Immersions website explains the four programme lines, the learning cycle, and the enquiry form for schools, universities, and organisations. The office listed on the site is Unit F02, City Galleria Mall, Spintex Road, Accra.",
      "The live site is at cardinalimmersions.com. This page records the Cardinal Immersions website Skytech Ghana built.",
    ],
    siteShows: [
      {
        title: "Four programme lines",
        body: "The Cardinal Immersions website sets out Cardinal GlobalEdge, Cardinal VisionSprint, Cardinal Nexus, and Cardinal InsightLab. Each line is written for a different group: young learners, young adults, professionals, or institutions.",
      },
      {
        title: "Learning in practice",
        body: "The homepage lists upcoming experiences and a past Istanbul Business Immersion. Visitors can open programmes or send an enquiry from the same site.",
      },
      {
        title: "A clear next step",
        body: "The Cardinal Immersions website asks schools, universities, and organisations to share an enquiry. Contact details on the site include hello@cardinalimmersions.com.",
      },
    ],
    faqs: [
      {
        question: "Who built the Cardinal Immersions website?",
        answer: "Skytech Ghana built the Cardinal Immersions website.",
      },
      {
        question: "Where is the live Cardinal Immersions website?",
        answer: "The live Cardinal Immersions website is https://cardinalimmersions.com/.",
      },
      {
        question: "What does the Cardinal Immersions website present?",
        answer: "The Cardinal Immersions website presents experiential education programmes, the learning approach, and an enquiry form.",
      },
    ],
  },
  {
    slug: "rickens-group",
    name: "Rickens Group",
    url: "https://www.rickensgroupltd.com/",
    host: "rickensgroupltd.com",
    sector: "Diversified group",
    location: "Accra, Ghana",
    image: "/images/work/rickens-group.png",
    imageAlt: "Rickens Group website homepage",
    h1: "Rickens Group website",
    metaTitle: "Rickens Group Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Rickens Group website for the Ghanaian group of companies across construction, energy, travel, media, trade, and industry.",
    lead: "Skytech Ghana built the Rickens Group website. The site presents a Ghanaian-owned group of companies and the seven specialist businesses under one standard.",
    summary: [
      "The Rickens Group website introduces the group, the leadership, the seven companies, and a contact form that continues on WhatsApp. The live footer states that the site was made by Skytech Ghana.",
      "The live site is at rickensgroupltd.com. This page is the Skytech Ghana record of the Rickens Group website.",
    ],
    siteShows: [
      {
        title: "One group, seven businesses",
        body: "The Rickens Group website names construction and infrastructure, travel study and work, oil gas and energy, roofing and building systems, multimedia, import export and security systems, and general metal works.",
      },
      {
        title: "Leadership and recognition",
        body: "The site has a leadership section for Dr. Adamu Cornelia and a list of awards and recognition published by Rickens Group. Partners and selected clients are shown on the homepage.",
      },
      {
        title: "Talk to the group",
        body: "The Rickens Group website publishes Accra contact details and a form for construction, travel, petroleum, roofing, media, trading, metalworks, or a general enquiry.",
      },
    ],
    faqs: [
      {
        question: "Who built the Rickens Group website?",
        answer: "Skytech Ghana built the Rickens Group website. The live footer says the site was made by Skytech Ghana.",
      },
      {
        question: "Where is the live Rickens Group website?",
        answer: "The live Rickens Group website is https://www.rickensgroupltd.com/.",
      },
      {
        question: "What does the Rickens Group website show?",
        answer: "The Rickens Group website shows the group, the seven companies, leadership, and a contact path.",
      },
    ],
  },
  {
    slug: "accord-industrial-services",
    name: "Accord Industrial Services",
    url: "https://accordindustrialservices.com/",
    host: "accordindustrialservices.com",
    sector: "PPE and safety equipment",
    location: "Lashibi Road, Tema, Accra",
    image: "/images/work/accord-industrial-services.png",
    imageAlt: "Accord Industrial Services website homepage",
    h1: "Accord Industrial Services website",
    metaTitle: "Accord Industrial Services Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Accord Industrial Services website for PPE, safety equipment, and site supply in Ghana and West Africa.",
    lead: "Skytech Ghana built the Accord Industrial Services website. The site presents PPE, safety equipment, and site supply for organisations in Ghana and West Africa.",
    summary: [
      "The Accord Industrial Services website lists products, services, sectors, and a contact path. The address on the site is Off Shalom Spot, Lashibi Road, Tema, Accra.",
      "The live site is at accordindustrialservices.com. This page records the Accord Industrial Services website Skytech Ghana built.",
    ],
    siteShows: [
      {
        title: "Products and site supply",
        body: "The Accord Industrial Services website shows hard hats, eye and ear protection, respirators, gloves, boots, workwear, first aid kits, fire extinguishers, and other site-safety items.",
      },
      {
        title: "Sectors served",
        body: "The homepage groups work across mining, construction, food and beverage, ports and logistics, and energy. Visitors can open products or services from the main menu.",
      },
      {
        title: "How to reach Accord",
        body: "The Accord Industrial Services website publishes phone numbers, the sales email, weekday hours, and a Let’s Talk path for procurement or site-level supply.",
      },
    ],
    faqs: [
      {
        question: "Who built the Accord Industrial Services website?",
        answer: "Skytech Ghana built the Accord Industrial Services website.",
      },
      {
        question: "Where is the live Accord Industrial Services website?",
        answer: "The live Accord Industrial Services website is https://accordindustrialservices.com/.",
      },
      {
        question: "What does the Accord Industrial Services website sell?",
        answer: "The Accord Industrial Services website presents PPE, safety equipment, power tools, and site supply.",
      },
    ],
  },
  {
    slug: "optevas-ghana",
    name: "Optevas Ghana",
    url: "https://optevasghanaltd.com/",
    host: "optevasghanaltd.com",
    sector: "Trade, projects, and supply",
    location: "Sakumono-Lashibi, Greater Accra",
    image: "/images/work/optevas-ghana.png",
    imageAlt: "Optevas Ghana website homepage",
    h1: "Optevas Ghana website",
    metaTitle: "Optevas Ghana Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Optevas Ghana website for trade, project stewardship, and supply, with commodities, credit, and capital equipment.",
    lead: "Skytech Ghana built the Optevas Ghana website. The site presents a Ghanaian-owned house of commerce, project stewardship, and supply.",
    summary: [
      "The Optevas Ghana website sets out commodities, financing, capital equipment, and the divisions for projects, brokerage, freight, procurement, and energy. The live footer states that the site was made by Skytech Ghana.",
      "The live site is at optevasghanaltd.com. This page is the Skytech Ghana record of the Optevas Ghana website.",
    ],
    siteShows: [
      {
        title: "Trade, projects, and supply",
        body: "The Optevas Ghana website opens with the line “We help overcome the challenges of trade.” It then explains commodities, credit, and capital equipment.",
      },
      {
        title: "Divisions on one site",
        body: "Visitors can read about facility and project management, brokerage and trade finance, freight forwarding, import and export, and energy and agriculture. Housing projects are also listed on the homepage.",
      },
      {
        title: "Contact in Sakumono-Lashibi",
        body: "The Optevas Ghana website publishes 59 Freedom Road, Sakumono-Lashibi, Greater Accra, with phone numbers and info@optevasghanaltd.com.",
      },
    ],
    faqs: [
      {
        question: "Who built the Optevas Ghana website?",
        answer: "Skytech Ghana built the Optevas Ghana website. The live footer says the site was made by Skytech Ghana.",
      },
      {
        question: "Where is the live Optevas Ghana website?",
        answer: "The live Optevas Ghana website is https://optevasghanaltd.com/.",
      },
      {
        question: "What does the Optevas Ghana website cover?",
        answer: "The Optevas Ghana website covers trade, projects, supply, commodities, credit, and capital equipment.",
      },
    ],
  },
  {
    slug: "terra-santa-lodgings",
    name: "Terra Santa Lodgings",
    url: "https://terrasantalodgings.com/",
    host: "terrasantalodgings.com",
    sector: "Lodgings",
    location: "Adenta, Accra",
    image: "/images/work/terra-santa-lodgings.png",
    imageAlt: "Terra Santa Lodgings website homepage",
    h1: "Terra Santa Lodgings website",
    metaTitle: "Terra Santa Lodgings Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Terra Santa Lodgings website for calm accommodation in Adenta, Accra, with rooms, amenities, and a booking path.",
    lead: "Skytech Ghana built the Terra Santa Lodgings website. The site presents calm accommodation in Accra, with rooms, amenities, and a path to check availability.",
    summary: [
      "The Terra Santa Lodgings website has Home, About, Amenities, Rooms, Contact, and Services. The location on the site is X9 Coffee Highway, Adenta Housing Down, Accra. The footer states that the site was designed by Skytech Ghana.",
      "The live site is at terrasantalodgings.com. This page records the Terra Santa Lodgings website Skytech Ghana built.",
    ],
    siteShows: [
      {
        title: "A quiet stay in Accra",
        body: "The Terra Santa Lodgings website opens with “Experience Authentic Comfort.” The About page describes a calm lodge for solo travellers, couples, families, and business stays in Adenta.",
      },
      {
        title: "Rooms and amenities",
        body: "The Rooms page lists the lodge rooms. The About page names Wi-Fi, parking, local dining, air conditioning, private bathrooms, and check-in at 2:00 PM with check-out at 11:00 AM.",
      },
      {
        title: "Check availability",
        body: "The Terra Santa Lodgings website keeps a Check Availability control on the page, with the lodge phone number +233 59 115 6756 in the header.",
      },
    ],
    faqs: [
      {
        question: "Who built the Terra Santa Lodgings website?",
        answer: "Skytech Ghana built the Terra Santa Lodgings website. The live footer says the site was designed by Skytech Ghana.",
      },
      {
        question: "Where is the live Terra Santa Lodgings website?",
        answer: "The live Terra Santa Lodgings website is https://terrasantalodgings.com/.",
      },
      {
        question: "What does the Terra Santa Lodgings website show?",
        answer: "The Terra Santa Lodgings website shows the lodge, rooms, amenities, services, and a path to check availability.",
      },
    ],
  },
  {
    slug: "angel-properties-ghana",
    name: "Angel Properties Ghana",
    url: "https://angelpropertiesgh.com/",
    host: "angelpropertiesgh.com",
    sector: "Real estate",
    location: "Accra, Ghana",
    image: "/images/work/angel-properties-ghana.png",
    imageAlt: "Angel Properties Ghana website homepage",
    h1: "Angel Properties Ghana website",
    metaTitle: "Angel Properties Ghana Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Angel Properties Ghana website for property development, investment, consultancy, and architectural design in Accra.",
    lead: "Skytech Ghana built the Angel Properties Ghana website. The site presents property development and management, investment services, consultancy, and architectural design.",
    summary: [
      "The Angel Properties Ghana website opens with the line “Crafting the Future, Building Excellence.” It then sets out the company’s services and a contact block for Accra.",
      "The live site is at angelpropertiesgh.com. This page records the Angel Properties Ghana website Skytech Ghana built. It is a company page, not a blog post.",
    ],
    siteShows: [
      {
        title: "Property services",
        body: "The Angel Properties Ghana website lists property development and management, investment services, consultancy and advisory, and architectural design.",
      },
      {
        title: "The company in Accra",
        body: "The homepage describes Angel Properties Ghana as a licensed real estate company working on property development in Ghana. The contact block lists American House, Marbelino, Accra.",
      },
      {
        title: "How to reach the company",
        body: "The Angel Properties Ghana website publishes +233 (0) 240883618 and angelproperties2015@gmail.com, with P. O. Box Ct 3618, Accra.",
      },
    ],
    faqs: [
      {
        question: "Who built the Angel Properties Ghana website?",
        answer: "Skytech Ghana built the Angel Properties Ghana website.",
      },
      {
        question: "Where is the live Angel Properties Ghana website?",
        answer: "The live Angel Properties Ghana website is https://angelpropertiesgh.com/.",
      },
      {
        question: "What does the Angel Properties Ghana website show?",
        answer: "The Angel Properties Ghana website shows property development, investment, consultancy, architectural design, and Accra contact details.",
      },
    ],
  },
  {
    slug: "hilces-international-school",
    name: "Hilces International School",
    url: "https://hilcesinternationalschool.com/",
    host: "hilcesinternationalschool.com",
    sector: "School",
    location: "Ghana",
    image: "/images/work/hilces-international-school.png",
    imageAlt: "Hilces International School website homepage",
    h1: "Hilces International School website",
    metaTitle: "Hilces International School Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the Hilces International School website for a hybrid British and GES curriculum, activities, gallery, and admissions.",
    lead: "Skytech Ghana built the Hilces International School website. The site presents a hybrid of the British and GES curriculums, with academics, activities, a gallery, and admissions.",
    summary: [
      "The Hilces International School website opens on the school and the path to apply. Home, About, Academics, Activities, Gallery, and Admissions sit in the main menu.",
      "The live site is at hilcesinternationalschool.com. This page records the Hilces International School website Skytech Ghana built.",
    ],
    siteShows: [
      {
        title: "Curriculum and school life",
        body: "The Hilces International School website describes a hybrid of British standards and GES values. It also points to academics, co-curricular activities, and facilities.",
      },
      {
        title: "Admissions",
        body: "The homepage and the Admissions path say the school admits students from 6 months old through to JHS 3. Visitors can apply from the same site.",
      },
      {
        title: "A clear school menu",
        body: "The Hilces International School website keeps About, Academics, Activities, Gallery, and Admissions in the header, so a parent can move from the homepage to the next page.",
      },
    ],
    faqs: [
      {
        question: "Who built the Hilces International School website?",
        answer: "Skytech Ghana built the Hilces International School website.",
      },
      {
        question: "Where is the live Hilces International School website?",
        answer: "The live Hilces International School website is https://hilcesinternationalschool.com/.",
      },
      {
        question: "What does the Hilces International School website show?",
        answer: "The Hilces International School website shows the curriculum, activities, gallery, facilities, and admissions.",
      },
    ],
  },
  {
    slug: "mbraze-hr-consult",
    name: "MBRAZE HR Consult",
    url: "https://mbrazehrconsult.com/",
    host: "mbrazehrconsult.com",
    sector: "HR consultancy",
    location: "Tema Community 9, Greater Accra",
    image: "/images/work/mbraze-hr-consult.png",
    imageAlt: "MBRAZE HR Consult website homepage",
    h1: "MBRAZE HR Consult website",
    metaTitle: "MBRAZE HR Consult Website | Skytech Ghana",
    metaDescription:
      "Skytech Ghana built the MBRAZE HR Consult website for recruitment, HR consulting, and career services from Tema, Ghana.",
    lead: "Skytech Ghana built the MBRAZE HR Consult website. The site presents recruitment, HR consulting, and career services for businesses and professionals.",
    summary: [
      "The MBRAZE HR Consult website opens with “Smarter people solutions.” Home, About, Services, Clients, and Contact sit in the main menu, with a path to book a consultation.",
      "The live site is at mbrazehrconsult.com. This page records the MBRAZE HR Consult website Skytech Ghana built.",
    ],
    siteShows: [
      {
        title: "HR and recruitment services",
        body: "The MBRAZE HR Consult website lists recruitment and executive search, strategic HR consulting, employee relations, performance management, HR outsourcing, and career services.",
      },
      {
        title: "Businesses and professionals",
        body: "The site has one path for leadership teams that need hiring and HR structure, and another path for candidates who need CV, interview, LinkedIn, or career coaching support.",
      },
      {
        title: "Contact in Tema",
        body: "The MBRAZE HR Consult website publishes Tema Community 9, +233 20 503 5782, and a consultation booking path. The homepage says the consultancy was founded in 2019.",
      },
    ],
    faqs: [
      {
        question: "Who built the MBRAZE HR Consult website?",
        answer: "Skytech Ghana built the MBRAZE HR Consult website.",
      },
      {
        question: "Where is the live MBRAZE HR Consult website?",
        answer: "The live MBRAZE HR Consult website is https://mbrazehrconsult.com/.",
      },
      {
        question: "What does the MBRAZE HR Consult website show?",
        answer: "The MBRAZE HR Consult website shows recruitment, HR consulting, career services, client work, and a consultation path.",
      },
    ],
  },
];

export function clientWorkBySlug(slug: string) {
  return CLIENT_WORK.find((item) => item.slug === slug);
}

export function relatedClientWork(slug: string, count = 3) {
  const index = CLIENT_WORK.findIndex((item) => item.slug === slug);
  if (index < 0) return CLIENT_WORK.slice(0, count);
  return Array.from({ length: Math.min(count, CLIENT_WORK.length - 1) }, (_, offset) => {
    return CLIENT_WORK[(index + offset + 1) % CLIENT_WORK.length];
  });
}
