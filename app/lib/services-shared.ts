export type ServiceMedia = "mark" | "image" | "video";

export interface FilmServiceItem {
  id: string;
  kicker: string;
  line: string;
  body: string;
  price: string;
  note: string;
  href: string;
  media: ServiceMedia;
  image?: string;
  imageAlt?: string;
  videoSrc?: string;
}

export interface FilmServiceStep {
  id: string;
  label: string;
  title: string;
  body: string;
}

export interface FilmServicesContent {
  services: FilmServiceItem[];
  steps: FilmServiceStep[];
}

export const DEFAULT_FILM_SERVICES: FilmServicesContent = {
  services: [
    {
      id: "website",
      kicker: "Website",
      line: "A business website should let customers enquire, book, or pay.",
      body: "Skytech Ghana builds websites for businesses in Accra. The work covers the pages, hosting, domain, and search setup, with support after the site is live.",
      price: "",
      note: "Hosting, domain, search, and maintenance stay with Skytech Ghana.",
      href: "/services/website",
      media: "mark",
    },
    {
      id: "app",
      kicker: "Mobile app",
      line: "A mobile app lets customers pay, book, or check an order on their phone.",
      body: "Skytech Ghana builds Android and iOS apps, with an admin side so your team can see the same orders, bookings, and customer records.",
      price: "",
      note: "The starting app covers 8 to 12 screens, the admin side, and the store listing.",
      href: "/services/mobile-app",
      media: "image",
      image: "/images/images/onlineEcommerceImage.png",
      imageAlt: "A customer completing an order",
    },
    {
      id: "seo",
      kicker: "SEO",
      line: "SEO helps customers find your business when they search on Google.",
      body: "Skytech Ghana works on the words customers type, the pages that answer those searches, and your local listing, so the business can be found after the site is live.",
      price: "",
      note: "Most sites use a monthly plan with a review every two weeks.",
      href: "/services/seo",
      media: "image",
      image: "/images/images/globeImage.png",
      imageAlt: "Search bringing a business up when a customer looks",
    },
    {
      id: "tour",
      kicker: "Virtual tour",
      line: "Walk the room before you book.",
      body: "A guest, a buyer, or an organiser moves through the space before they arrive. Built for hospitality and property.",
      price: "",
      note: "Hospitality · Hotels · Apartments · Airbnb · Event centres · Real estate",
      href: "/services/virtual-tour",
      media: "video",
      videoSrc: "/videos/virtual-tour.mp4",
    },
    {
      id: "crm",
      kicker: "Customer management software",
      line: "Keep every customer in one place.",
      body: "When someone calls or writes in, their name stays here with what they asked for and whether they have paid. You always know who needs a follow-up next.",
      price: "",
      note: "Pay each month, or for the year.",
      href: "/services/crm",
      media: "image",
      image: "/images/crm-board-crop.jpg",
      imageAlt: "Customer list showing names, requests, and payment status",
    },
  ],
  steps: [
    {
      id: "brief",
      label: "01",
      title: "The brief",
      body: "What the business sells, and the step a customer should take.",
    },
    {
      id: "build",
      label: "02",
      title: "The build",
      body: "Design, pages, and the offer, made in Accra.",
    },
    {
      id: "after",
      label: "03",
      title: "The year after",
      body: "Hosting, domain, search, and a person who still answers.",
    },
  ],
};

export function normalizeFilmServicesContent(
  raw: Partial<FilmServicesContent> | null | undefined,
): FilmServicesContent {
  const services =
    Array.isArray(raw?.services) && raw!.services!.length > 0
      ? raw!.services!.map((item, index) => ({
          id: item.id || `service-${index + 1}`,
          kicker: item.kicker || "",
          line: item.line || "",
          body: item.body || "",
          price: item.price || "",
          note: item.note || "",
          href: item.href || "/pricing",
          media: (item.media === "image" || item.media === "video" || item.media === "mark"
            ? item.media
            : "mark") as ServiceMedia,
          image: item.image || "",
          imageAlt: item.imageAlt || "",
          videoSrc: item.videoSrc || "/videos/virtual-tour.mp4",
        }))
      : DEFAULT_FILM_SERVICES.services;

  const steps =
    Array.isArray(raw?.steps) && raw!.steps!.length > 0
      ? raw!.steps!.map((item, index) => ({
          id: item.id || `step-${index + 1}`,
          label: item.label || String(index + 1).padStart(2, "0"),
          title: item.title || "",
          body: item.body || "",
        }))
      : DEFAULT_FILM_SERVICES.steps;

  return { services, steps };
}
