"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";
import FilmNav from "@/components/skytech/layout/FilmNav";
import { useRise } from "@/components/skytech/motion/useRise";
import type { BlogPost } from "@/app/lib/blog";
import type { FilmServiceItem, FilmServiceStep } from "@/app/lib/services-shared";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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
  const root = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  const syncingScroll = useRef(false);
  useLenis(() => {
    if (syncingScroll.current) return;
    syncingScroll.current = true;
    ScrollTrigger.update();
    syncingScroll.current = false;
  });

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const pin = pinRef.current;
      if (!pin) return;
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", pin);
      if (panels.length < 2) return;

      gsap.set(pin, { height: "calc(100svh - 8.25rem)", overflow: "hidden" });
      panels.forEach((panel, index) => {
        gsap.set(panel, {
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          zIndex: index + 1,
          yPercent: index === 0 ? 0 : 100,
        });
      });

      const timeline = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: pin,
          start: "top 84px",
          end: () => `+=${panels.length * 90}%`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
        },
      });

      panels.forEach((panel, index) => {
        if (index === 0) return;
        timeline.to(panel, { yPercent: 0 }, index - 1);
        timeline.to(panels[index - 1], { backgroundColor: "#e6e6e4" }, index - 1);
      });

      gsap.to("[data-chev]", {
        x: 12,
        duration: 0.85,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });
    return () => motion.revert();
  }, { scope: root });

  return (
    <div ref={ref} className="px-3 pb-16 pt-4 md:px-5 md:pt-5">
      <div ref={root} className="mx-auto max-w-[1280px]">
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
        <div ref={pinRef} className="relative mt-4 overflow-visible rounded-[28px] bg-white">
          {services.map((service, index) => (
            <article
              key={service.id || `${service.kicker}-${index}`}
              data-panel
              className="grid items-center gap-6 bg-white px-5 py-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12 md:px-12"
            >
              <p className="font-display text-[clamp(5.5rem,11vw,8.5rem)] font-medium leading-[0.8] tracking-tight">
                {index + 1}
              </p>
              <div className="max-w-xl">
                <p className="text-xs text-black/40">({service.kicker})</p>
                <h2 className="mt-3 font-display text-3xl font-medium leading-[1.02] tracking-tight md:text-[2.6rem]">
                  {service.line}
                </h2>
                <ServiceMedia service={service} />
                <p className="mt-4 text-sm leading-relaxed text-black/55">{service.body}</p>
                {service.price ? (
                  <p className="mt-4 inline-flex rounded-full bg-[#1C4B9A] px-4 py-1.5 text-sm font-medium text-white">
                    {service.price}
                  </p>
                ) : null}
                {service.note ? (
                  <p className="mt-3 text-xs leading-relaxed text-black/45">{service.note}</p>
                ) : null}
                <Link
                  href={service.href || "/#pricing"}
                  className="mt-3 inline-block text-sm underline decoration-black/30 underline-offset-4"
                >
                  See this offer
                </Link>
              </div>
            </article>
          ))}

          <article data-panel className="flex flex-col justify-center bg-white px-5 py-10 md:px-12">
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
        </div>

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

function ServiceMedia({ service }: { service: FilmServiceItem }) {
  if (service.media === "mark") {
    return (
      <div className="mt-6 inline-flex h-24 w-36 items-center justify-center rounded-2xl bg-[#1C4B9A]">
        <span data-chev className="font-display text-4xl font-medium tracking-tighter text-white">
          {">>"}
        </span>
      </div>
    );
  }
  if (service.media === "video") {
    return (
      <div className="relative mt-6 h-36 w-full max-w-sm overflow-hidden rounded-2xl bg-black">
        <video
          src={service.videoSrc || "/videos/virtual-tour.mp4"}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          aria-label={service.imageAlt || service.kicker}
        />
      </div>
    );
  }
  if (!service.image) return null;
  return (
    <div className="relative mt-6 h-36 w-full max-w-sm overflow-hidden rounded-2xl bg-[#f3f3f1]">
      <Image src={service.image} alt={service.imageAlt || ""} fill className="object-cover" sizes="420px" />
    </div>
  );
}
