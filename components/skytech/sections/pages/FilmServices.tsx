"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLenis } from "lenis/react";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";
import FilmNav from "@/components/skytech/layout/FilmNav";
import { useRise } from "@/components/skytech/motion/useRise";
import type { BlogPost } from "@/app/lib/blog";
import type { FilmServiceItem, FilmServiceStep } from "@/app/lib/services-shared";

const cardFills = [
  "linear-gradient(to right, #000364, #1C4B9A 62%, #2F5EAE)",
  "linear-gradient(to right, #00024a, #163E82 58%, #1C4B9A)",
  "linear-gradient(to right, #000364, #2458A8 55%, #163E82)",
  "linear-gradient(to right, #001f88, #1C4B9A 60%, #000364)",
  "linear-gradient(to right, #000364, #163E82 50%, #5C7EBE)",
];

const practices = [
  {
    kicker: "Digital development",
    title: "Build what the customer actually uses.",
    body: "A professional business digital development company starts from the step you want someone to take: ask, book, pay, or come back. Skytech Ghana builds that step in Accra, and the figure on the card is the figure on the invoice.",
    points: [
      "A website when they need a page that can take the enquiry, the booking, or the payment. A simpler site starts at GH₵3,500. Most businesses start at GH₵8,399.",
      "A mobile app when the job happens on the phone and the desk needs to see the same order. Android and iOS start at GH₵24,000.",
      "A virtual tour when a guest or a buyer should walk the room first. Hospitality and property, from GH₵8,799.",
      "Customer management software when names, requests, and payments are slipping. GH₵200 a month, or GH₵2,400 for the year.",
    ],
  },
  {
    kicker: "IT services",
    title: "Keep it online after the launch week.",
    body: "IT services experts stay on the work. Hosting, the domain, updates, and a person who still answers are part of looking after the build, not a second company you have to find later.",
    points: [
      "The site stays up, the domain stays yours, and small changes do not wait for a new project.",
      "Search is monthly work. A new site does not rank because it launched. Plans start at GH₵1,500 a month. Most sites take GH₵3,500 a month.",
      "You know who to call in Accra when something breaks, or when the offer on the page needs to change.",
    ],
  },
  {
    kicker: "Digital consulting",
    title: "Decide what to build before you spend.",
    body: "Digital consulting is the brief. We start from what the business sells and the step a customer should take, then say what to build now and what can wait until that first offer is working.",
    points: [
      "Whether you need a site, an app, a tour, or the desk software first.",
      "What the page must let a customer do, in one clear action.",
      "What to leave out so the first launch is something you can run.",
    ],
  },
  {
    kicker: "Digital ads",
    title: "Point the spend at an offer that is ready.",
    body: "Digital ads strategists plan who should see the ad, which offer it opens, and what a useful result is: a call, a booking, or a payment. The page they land on has to be able to take that step.",
    points: [
      "The customer you want, and the offer they should meet.",
      "The page the ad opens, written so that step can happen.",
      "A simple way to tell if the spend brought enquiries, or only clicks.",
    ],
  },
];

export default function FilmServices({
  posts = [],
  services = [],
  steps = [],
}: {
  posts?: BlogPost[];
  services?: FilmServiceItem[];
  steps?: FilmServiceStep[];
}) {
  const ref = useRise<HTMLDivElement>();
  const stackRef = useRef<HTMLDivElement>(null);

  const settleCards = () => {
    const parents = stackRef.current?.querySelectorAll<HTMLElement>("[data-sticky-card]") ?? [];
    let activeIndex = -1;
    const line = window.innerHeight / (window.innerWidth <= 768 ? 1.3 : 1);
    parents.forEach((section, index) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < line && rect.bottom > line) activeIndex = index;
    });
    parents.forEach((section, index) => {
      const card = section.querySelector("[data-service-card]");
      card?.classList.toggle("scale-[0.94]", index < activeIndex);
    });
  };

  useLenis(() => {
    settleCards();
  });

  useEffect(() => {
    settleCards();
    window.addEventListener("scroll", settleCards, { passive: true });
    return () => window.removeEventListener("scroll", settleCards);
  }, [services.length]);

  return (
    <div ref={ref} className="px-3 pb-16 pt-4 md:px-5 md:pt-5">
      <div className="mx-auto max-w-[1280px]">
        <FilmNav />
        <header className="px-2 pb-2 pt-8 md:px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Services</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-6xl">
            IT services, digital consulting, and digital ads.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60">
            Skytech Ghana is a professional business digital development company. The IT services are the site, the app, the search, the tour, and the CRM. Digital consulting and digital ads strategy sit in the same plan, so the build and the customers are decided together.
          </p>
        </header>
        <div ref={stackRef} className="relative mt-8">
          {services.map((service, index) => (
            <div
              key={service.id || `${service.kicker}-${index}`}
              data-sticky-card
              className="sticky top-[12vh] z-10 pb-16"
              style={{ zIndex: index + 1 }}
            >
              <article
                data-service-card
                className="relative mx-auto flex h-[75vh] min-h-[550px] w-[92vw] max-w-[920px] origin-top flex-col overflow-hidden rounded-[35px] border border-white/25 px-6 py-8 text-white shadow-[0_24px_60px_rgba(0,3,100,.18)] transition-transform duration-300 md:w-[70vw] md:px-12 md:py-10"
                style={{ backgroundImage: cardFills[index % cardFills.length] }}
              >
                <p className="inline-flex w-fit rounded-md bg-white/15 px-4 py-2 text-sm font-semibold">
                  {service.kicker || "Services"}
                </p>
                <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 text-center">
                  <h2 className="max-w-3xl font-display text-[clamp(1.8rem,4.2vw,3.6rem)] font-semibold uppercase leading-[0.95] tracking-tight">
                    {service.line}
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">{service.body}</p>
                  {service.price ? <p className="mt-4 text-sm font-semibold">{service.price}</p> : null}
                  {service.note ? <p className="mt-2 max-w-lg text-sm text-white/70">{service.note}</p> : null}
                </div>
                <Link
                  href={service.href || "/#pricing"}
                  className="absolute bottom-6 right-6 flex h-[90px] w-[90px] flex-col items-center justify-center rounded-full bg-white text-center text-sm font-medium leading-tight text-[#000364]"
                >
                  See
                  <br />
                  offer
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
              {steps.map((step) => (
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

        <section className="mt-4">
          <div className="px-2 md:px-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">The work in plain words</p>
            <h2 className="mt-2 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-5xl">
              One company for the build, the care, the advice, and the ads.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60">
              Skytech Ghana works with businesses in Accra that need the digital product and the plan in the same place. These are the four parts of that work.
            </p>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {practices.map((practice) => (
              <article key={practice.title} className="rounded-[28px] bg-white p-6 md:p-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-black/40">{practice.kicker}</p>
                <h3 className="mt-3 font-display text-3xl font-medium tracking-tight">{practice.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-black/60">{practice.body}</p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#000364]">
                  {practice.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-[28px] bg-[#F5F6FB] px-6 py-12 md:px-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">For the business and the customer</p>
          <h2 className="mt-2 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-5xl">
            Useful before anyone spends on a build or an ad.
          </h2>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            <article className="rounded-[24px] bg-white p-6 md:p-8">
              <h3 className="font-display text-2xl font-medium tracking-tight">If you run the business</h3>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-black/65">
                <p>
                  Start with the sale you want in the next few months, not with a list of pages. A hotel wants a booking. A shop wants a payment. A clinic wants the right person to call back. The site, the app, and the ads only help if that step is named first.
                </p>
                <p>
                  Ask for one action on the page. If a visitor can enquire, book, and pay, and also download three brochures, most of them do none of it. Digital consulting is deciding which action matters this season, and which one can wait.
                </p>
                <p>
                  Do not buy ads until that page can finish the step. A click that lands on a number with no answer, or a form nobody checks, is spent money. Digital ads strategy is the match between the person, the offer, and a page that can take the call, the booking, or the payment.
                </p>
                <p>
                  Plan the month after launch before you sign. Hosting, the domain, small edits, and search are IT services. If nobody owns them, the site goes quiet and the customer who found you last month cannot find you again.
                </p>
              </div>
            </article>
            <article className="rounded-[24px] bg-[#000364] p-6 text-white md:p-8">
              <h3 className="font-display text-2xl font-medium tracking-tight">If you are the customer</h3>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-white/75">
                <p>
                  You looked because you already want something: a room, a product, a visit, or an answer. You should not have to explain that three times, on WhatsApp, on a call, and again in person.
                </p>
                <p>
                  A clear page lets you ask, book, or pay in one place, and tells you what happens next. A tour lets you walk the room before you travel or before you pay a deposit. An app is for the time you come back to check a booking, an order, or a balance.
                </p>
                <p>
                  You should be able to find the business when you search the service and the city, not only when someone sends you a link. That is the search work, done after the page exists.
                </p>
                <p>
                  If you already wrote in, your name and what you asked for should still be there when someone replies. That is what the customer list is for. You are not starting from zero each time you call.
                </p>
              </div>
            </article>
          </div>
        </section>

        {posts.length > 0 ? (
          <section data-rise className="mt-4">
            <div className="flex flex-wrap items-end justify-between gap-4 px-1">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Insights</p>
                <h2 className="mt-2 font-display text-4xl font-medium tracking-tight md:text-5xl">Notes on the work.</h2>
              </div>
              <Link href="/insights" className="rounded-full bg-white px-4 py-2 text-sm font-medium">
                All articles
              </Link>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.slug} href={`/insights/${post.slug}`} className="overflow-hidden rounded-[28px] bg-white">
                  {post.coverImage ? (
                    <span className="relative block h-44">
                      <Image src={post.coverImage} alt="" fill className="object-cover" sizes="380px" />
                    </span>
                  ) : null}
                  <span className="block p-5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-black/40">{post.category || "Notes"}</span>
                    <span className="mt-2 block font-display text-2xl font-medium leading-tight tracking-tight">
                      {post.title}
                    </span>
                    <span className="mt-3 block text-sm leading-relaxed text-black/60">{post.excerpt}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
