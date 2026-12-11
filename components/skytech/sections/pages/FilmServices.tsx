"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useLenis } from "lenis/react";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";
import FilmNav from "@/components/skytech/layout/FilmNav";
import type { FilmServiceItem, FilmServiceStep } from "@/app/lib/services-shared";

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
  action: string;
};

const serviceCards: ServiceCard[] = [
  {
    id: "website",
    kicker: "Website",
    idea: "A page is an opportunity only when the next step is on it.",
    offer: "Our website is where a customer asks, books, or pays.",
    price: "GH₵3,500 · GH₵8,399 · GH₵14,755",
    href: "/pricing?service=website",
    action: "See offer",
  },
  {
    id: "app",
    kicker: "Mobile app",
    idea: "The customer comes back on the phone, not in a new conversation.",
    offer: "Our mobile app keeps the order, the booking, and the desk on one job.",
    price: "From GH₵24,000",
    href: "/pricing?service=app",
    action: "See offer",
  },
  {
    id: "seo",
    kicker: "SEO",
    idea: "A finished site still has to be the one they find.",
    offer: "Our SEO puts your business in front of people already looking.",
    price: "From GH₵1,500/month · most plans GH₵3,500",
    href: "/pricing?service=seo",
    action: "See offer",
  },
  {
    id: "tour",
    kicker: "Virtual tour",
    idea: "People decide faster when they can walk the room first.",
    offer: "Our virtual tour lets a guest or a buyer move through the space before they book.",
    price: "GH₵8,799",
    href: "/pricing?service=tour",
    action: "See offer",
  },
  {
    id: "crm",
    kicker: "CRM",
    idea: "A customer you already know should not start from zero.",
    offer: "Our CRM keeps the name, the request, and the payment in one place.",
    price: "GH₵200/month · or GH₵2,400/year",
    href: "/pricing?service=crm",
    action: "See offer",
  },
  {
    id: "consulting",
    kicker: "Digital consulting",
    idea: "The first build should be the one the sale needs now.",
    offer: "Our digital consulting decides what to build, and what can wait.",
    href: "/contact",
    action: "Talk",
  },
  {
    id: "ads",
    kicker: "Digital ads",
    idea: "A click only counts when the page it opens can finish the job.",
    offer: "Our digital ads send people to an offer ready for a call, a booking, or a payment.",
    href: "/contact",
    action: "Talk",
  },
];

const fallbackSteps: FilmServiceStep[] = [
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
];

function cardsWithLinks(services: FilmServiceItem[]) {
  const byId = new Map(services.map((service) => [service.id, service]));
  return serviceCards.map((card) => {
    const match = byId.get(card.id);
    return match?.href ? { ...card, href: match.href } : card;
  });
}

export default function FilmServices({
  services = [],
  steps = [],
}: {
  services?: FilmServiceItem[];
  steps?: FilmServiceStep[];
}) {
  const stackRef = useRef<HTMLDivElement>(null);
  const cards = cardsWithLinks(services);
  const workSteps = steps.length > 0 ? steps : fallbackSteps;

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
    <div className="px-3 pb-16 pt-4 md:px-5 md:pt-5">
      <div className="mx-auto max-w-[1280px]">
        <FilmNav />
        <header className="mx-auto max-w-[920px] px-2 pb-2 pt-8 text-center md:px-4">
          <h1 className="font-display text-4xl font-medium leading-tight tracking-tight md:text-6xl">Services</h1>
          <p className="mt-3 text-base leading-snug text-black/60">
            Website, mobile app, SEO, virtual tour, CRM, consulting, and ads.
          </p>
        </header>
        <div ref={stackRef} className="relative mt-6">
          {cards.map((service, index) => (
            <div
              key={service.id}
              data-sticky-card
              className="sticky top-[12vh] z-10 flex justify-center pb-8"
              style={{ zIndex: index + 1 }}
            >
              <article
                data-service-card
                className="relative flex h-[75vh] min-h-[550px] w-[92vw] max-w-[920px] origin-top flex-col overflow-hidden rounded-[35px] border border-white/25 px-6 py-8 text-white shadow-[0_24px_60px_rgba(0,3,100,.18)] transition-transform duration-300 md:w-[70vw] md:px-12 md:py-10"
                style={{ backgroundImage: cardFills[index % cardFills.length] }}
              >
                <p className="inline-flex w-fit rounded-md bg-white/15 px-4 py-2 text-sm font-semibold">{service.kicker}</p>
                <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 pb-16 text-center">
                  <h2 className="max-w-3xl font-display text-[clamp(1.7rem,3.6vw,3.15rem)] font-semibold leading-[1.05] tracking-tight">
                    {service.idea}
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-snug text-white/90 md:text-lg">{service.offer}</p>
                  {service.price ? <p className="mt-4 text-sm font-semibold tracking-tight">{service.price}</p> : null}
                </div>
                <Link
                  href={service.href}
                  className="absolute bottom-6 right-6 flex h-[90px] w-[90px] flex-col items-center justify-center rounded-full bg-white text-center text-sm font-medium leading-tight text-[#000364]"
                >
                  {service.action === "Talk" ? (
                    "Talk"
                  ) : (
                    <>
                      See
                      <br />
                      offer
                    </>
                  )}
                </Link>
              </article>
            </div>
          ))}
        </div>

        <article className="mx-auto mt-4 max-w-[920px] rounded-[28px] bg-white px-5 py-10 md:px-12">
          <h2 className="max-w-3xl font-display text-5xl font-medium leading-[0.9] tracking-tight md:text-7xl">
            HOW THE WORK MOVES
          </h2>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {workSteps.map((step) => (
              <div key={step.id || step.label} className="rounded-2xl bg-[#F5F6FB] p-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-black/40">{step.label}</p>
                <h3 className="mt-2 font-display text-2xl font-medium">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/55">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/#pricing" className="rounded-full bg-[#1C4B9A] px-5 py-2.5 text-sm font-medium text-white">
              See the offers
            </Link>
            <BookMeetingButton className="rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium">
              Book a meeting
            </BookMeetingButton>
          </div>
        </article>
      </div>
    </div>
  );
}
