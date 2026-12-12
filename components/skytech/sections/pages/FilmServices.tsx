"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useLenis } from "lenis/react";
import type { FilmServiceItem } from "@/app/lib/services-shared";

const cardFills = [
  "linear-gradient(to right, #000364, #1C4B9A 62%, #2F5EAE)",
  "linear-gradient(to right, #00024a, #163E82 58%, #1C4B9A)",
  "linear-gradient(to right, #000364, #2458A8 55%, #163E82)",
  "linear-gradient(to right, #001f88, #1C4B9A 60%, #000364)",
  "linear-gradient(to right, #000364, #163E82 50%, #5C7EBE)",
  "linear-gradient(to right, #000364, #1C4B9A 48%, #00024a)",
  "linear-gradient(to right, #163E82, #000364 70%, #1C4B9A)",
];

type ServiceCard = {
  id: string;
  kicker: string;
  idea: string;
  offer: string;
  price?: string;
  href: string;
};

const serviceCards: ServiceCard[] = [
  {
    id: "website",
    kicker: "Website",
    idea: "A website that cannot take the booking is just a brochure.",
    offer: "Ours is where they ask, book, or pay, without chasing you on WhatsApp.",
    price: "GH₵3,500 · GH₵8,399 · GH₵14,755",
    href: "/services/website",
  },
  {
    id: "seo",
    kicker: "SEO",
    idea: "If you are not in the first results, they buy from the business that is.",
    offer: "Our SEO puts you in front of people already searching for what you sell, or the service you offer.",
    price: "From GH₵1,500/month · most plans GH₵3,500",
    href: "/services/seo",
  },
  {
    id: "tour",
    kicker: "Virtual tour",
    idea: "A guest who cannot walk the room books the place that lets them.",
    offer: "Our virtual tour lets them move through the space before they pay the deposit.",
    price: "GH₵8,799",
    href: "/services/virtual-tour",
  },
  {
    id: "crm",
    kicker: "CRM",
    idea: "Your customers are stuck in chats. Nobody knows who to call next.",
    offer: "Skytech CRM keeps the name, the request, and whether they have paid, so the team knows the next step.",
    price: "GH₵200/month · or GH₵2,400/year",
    href: "/services/crm",
  },
  {
    id: "consulting",
    kicker: "Digital consulting",
    idea: "Building everything at once is how the budget dies before the first sale.",
    offer: "Our digital consulting tells you what to build now, and what can wait.",
    href: "/services/digital-consulting",
  },
  {
    id: "ads",
    kicker: "Digital ads",
    idea: "Boosting a post and hoping is not a plan.",
    offer: "Our digital ads only send people to a page that can take the call, the booking, or the payment.",
    href: "/services/digital-ads",
  },
];

function cardsWithLinks(services: FilmServiceItem[]) {
  const byId = new Map(services.map((service) => [service.id, service]));
  return serviceCards.map((card) => {
    const pageById: Record<string, string> = {
      website: "/services/website",
      seo: "/services/seo",
      tour: "/services/virtual-tour",
      crm: "/services/crm",
      consulting: "/services/digital-consulting",
      ads: "/services/digital-ads",
    };
    const page = pageById[card.id];
    if (page) return { ...card, href: page };
    const match = byId.get(card.id);
    return match?.href ? { ...card, href: match.href } : card;
  });
}

export default function FilmServices({ services = [] }: { services?: FilmServiceItem[] }) {
  const stackRef = useRef<HTMLDivElement>(null);
  const cards = cardsWithLinks(services);

  const settleCards = () => {
    const parents = stackRef.current?.querySelectorAll<HTMLElement>("[data-sticky-card]") ?? [];
    const stickLine = window.innerHeight * 0.12 + 8;
    let activeIndex = -1;
    parents.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= stickLine) activeIndex = index;
    });
    parents.forEach((section, index) => {
      const card = section.querySelector<HTMLElement>("[data-service-card]");
      if (!card) return;
      const covered = activeIndex > 0 && index < activeIndex;
      card.style.transform = covered ? "scale(0.94)" : "scale(1)";
    });
  };

  useLenis(() => {
    settleCards();
  });

  useEffect(() => {
    settleCards();
    window.addEventListener("scroll", settleCards, { passive: true });
    window.addEventListener("resize", settleCards);
    return () => {
      window.removeEventListener("scroll", settleCards);
      window.removeEventListener("resize", settleCards);
    };
  }, [cards.length]);

  return (
    <section id="services" className="relative scroll-mt-24 px-3 pb-4 pt-8 md:px-5 md:pt-12">
      <h2 className="mx-auto max-w-[1180px] px-2 pb-6 text-center font-display text-[clamp(3rem,8vw,6.2rem)] font-medium leading-[0.9] tracking-tight text-[#000364] md:pb-8">
        Our services
      </h2>
      <div ref={stackRef} className="relative mx-auto max-w-[1180px]">
          {cards.map((service, index) => (
            <div
              key={service.id}
              data-sticky-card
              className="sticky top-[12vh] z-10 flex justify-center pb-8"
              style={{ zIndex: index + 1 }}
            >
              <article
                data-service-card
                className="relative flex h-[75vh] min-h-[550px] w-full origin-top flex-col overflow-hidden rounded-[28px] border border-white/25 px-6 py-8 text-white shadow-[0_24px_60px_rgba(0,3,100,.18)] transition-transform duration-300 md:px-12 md:py-10"
                style={{ backgroundImage: cardFills[index % cardFills.length] }}
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="inline-flex w-fit rounded-md bg-white/15 px-4 py-2 text-sm font-semibold">{service.kicker}</p>
                  <Link href={service.href} className="text-sm font-semibold underline decoration-white/40 underline-offset-4">
                    Read more
                  </Link>
                </div>
                <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 text-center">
                  <h2 className="max-w-3xl font-display text-[clamp(1.7rem,3.6vw,3.15rem)] font-semibold leading-[1.05] tracking-tight">
                    {service.idea}
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-snug text-white/90 md:text-lg">{service.offer}</p>
                  {service.price ? <p className="mt-4 text-sm font-semibold tracking-tight">{service.price}</p> : null}
                </div>
              </article>
            </div>
          ))}
      </div>
    </section>
  );
}
