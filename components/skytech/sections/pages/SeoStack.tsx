"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLenis } from "lenis/react";

const cardFills = [
  "linear-gradient(to right, #000364, #1C4B9A 62%, #2F5EAE)",
  "linear-gradient(to right, #00024a, #163E82 58%, #1C4B9A)",
  "linear-gradient(to right, #000364, #2458A8 55%, #163E82)",
  "linear-gradient(to right, #001f88, #1C4B9A 60%, #000364)",
  "linear-gradient(to right, #000364, #163E82 50%, #5C7EBE)",
  "linear-gradient(to right, #000364, #1C4B9A 48%, #00024a)",
];

export default function SeoStack({
  items,
  label = "SEO",
  problem = [
    "You have a website. Nobody is seeing you.",
    "If nobody sees you, we're sorry, you'll not make money organically.",
  ],
  corner,
}: {
  items: { title: string; body: string }[];
  label?: string;
  problem?: [string, string];
  corner?: { src: string; alt: string };
}) {
  const stackRef = useRef<HTMLDivElement>(null);

  const settleCards = () => {
    const root = stackRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>("[data-line-runway]").forEach((runway) => {
      const lines = runway.querySelectorAll<HTMLElement>("[data-line]");
      if (lines.length < 2) return;
      const card = runway.querySelector<HTMLElement>("[data-service-card]");
      const pin = window.innerHeight * 0.12;
      const range = Math.max(runway.offsetHeight - (card?.offsetHeight ?? 0) - pin, 1);
      const scrolled = Math.min(Math.max(pin - runway.getBoundingClientRect().top, 0), range);
      const progress = scrolled / range;
      const ease = (value: number) => {
        const t = Math.min(Math.max(value, 0), 1);
        return t * t * (3 - 2 * t);
      };
      const beat = (start: number, enter: number, leave: number, end: number) => {
        const inn = start <= 0 ? 1 : ease((progress - start) / (enter - start));
        const out = end >= 1 ? 0 : ease((progress - leave) / (end - leave));
        return inn * (1 - out);
      };
      const windows =
        lines.length === 3
          ? [
              [-1, 0, 0.16, 0.36],
              [0.28, 0.46, 0.56, 0.76],
              [0.66, 0.88, 1.2, 1.4],
            ]
          : [
              [-1, 0, 0.1, 0.42],
              [0.34, 0.7, 1.2, 1.4],
            ];
      let shown = 0;
      lines.forEach((line, index) => {
        const [start, enter, leave, end] = windows[index];
        const amount = beat(start, enter, leave, end);
        line.style.opacity = String(amount);
        const rising = index === 0 ? 0 : 1 - ease((progress - start) / (enter - start));
        const leaving = end >= 1 ? 0 : ease((progress - leave) / (end - leave));
        line.style.transform = `translate3d(0, ${((leaving * -40) + (rising * 40)).toFixed(2)}px, 0)`;
        if (amount > (Number(lines[shown].style.opacity) || 0)) shown = index;
      });
      lines.forEach((line, index) => {
        line.setAttribute("aria-hidden", index === shown ? "false" : "true");
      });
      const wash = card?.querySelector<HTMLElement>("[data-problem-fill]");
      if (wash) {
        wash.style.opacity = String(ease((progress - 0.08) / 0.22));
      }
      const whiteWash = card?.querySelector<HTMLElement>("[data-fix-fill]");
      if (whiteWash) {
        whiteWash.style.opacity = String(ease((progress - 0.26) / 0.2));
      }
    });

    const parents = root.querySelectorAll<HTMLElement>("[data-sticky-card]");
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
  }, [items.length]);

  return (
    <section className="relative px-3 pb-4 pt-6 md:px-5 md:pt-10">
      <div ref={stackRef} className="relative mx-auto max-w-[1180px]">
        <div data-line-runway className="relative h-[300vh]">
          <div data-sticky-card className="sticky top-[12vh] z-10 flex justify-center pb-8" style={{ zIndex: 1 }}>
            <article
              data-service-card
              className="relative flex h-[75vh] min-h-[550px] w-full origin-top flex-col overflow-hidden rounded-[28px] border border-[#000364]/10 bg-white px-6 py-8 text-[#000364] shadow-[0_24px_60px_rgba(0,3,100,.18)] transition-transform duration-300 md:px-12 md:py-10"
            >
              <div
                data-problem-fill
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0"
                style={{ backgroundImage: cardFills[4] }}
              />
              <h2 className="relative z-10 flex flex-1 items-center justify-center text-center font-display text-[clamp(3.4rem,9vw,7.2rem)] font-semibold leading-[0.9] tracking-tight">
                <span data-line className="absolute inset-x-6">
                  The Problem
                </span>
                <span data-line className="absolute inset-x-4 text-[clamp(1.85rem,4.4vw,3.7rem)] leading-[1.02] text-white opacity-0 md:inset-x-10" aria-hidden="true">
                  {problem[0]}
                </span>
                <span data-line className="absolute inset-x-4 text-[clamp(1.85rem,4.4vw,3.7rem)] font-medium leading-[1.02] text-white opacity-0 md:inset-x-10" aria-hidden="true">
                  {problem[1]}
                </span>
              </h2>
            </article>
          </div>
        </div>
        <div data-line-runway className="relative h-[220vh]">
          <div data-sticky-card className="sticky top-[12vh] z-10 flex justify-center pb-8" style={{ zIndex: 2 }}>
            <article
              data-service-card
              className="relative flex h-[75vh] min-h-[550px] w-full origin-top flex-col overflow-hidden rounded-[28px] border border-white/25 px-6 py-8 text-white shadow-[0_24px_60px_rgba(0,3,100,.18)] transition-transform duration-300 md:px-12 md:py-10"
              style={{ backgroundImage: cardFills[0] }}
            >
              <div data-fix-fill aria-hidden className="pointer-events-none absolute inset-0 bg-white opacity-0" />
              <h2 className="relative z-10 flex flex-1 items-center justify-center text-center font-display text-[clamp(3.4rem,9vw,7.2rem)] font-semibold leading-[0.9] tracking-tight">
                <span data-line className="absolute inset-x-6">
                  How We fix
                </span>
                <span data-line className="absolute inset-x-6 text-[#000364] opacity-0" aria-hidden="true">
                  Your Problem?
                </span>
              </h2>
            </article>
          </div>
        </div>
        {items.map((item, index) => (
          <div
            key={item.title}
            data-sticky-card
            className="sticky top-[12vh] z-10 flex justify-center pb-8"
            style={{ zIndex: index + 3 }}
          >
            <article
              data-service-card
              className="relative flex h-[75vh] min-h-[550px] w-full origin-top flex-col overflow-hidden rounded-[28px] border border-white/25 px-6 py-8 text-white shadow-[0_24px_60px_rgba(0,3,100,.18)] transition-transform duration-300 md:px-12 md:py-10"
              style={{ backgroundImage: cardFills[(index + 1) % cardFills.length] }}
            >
              <p className="inline-flex w-fit rounded-md bg-white/15 px-4 py-2 text-sm font-semibold">
                {label} · {String(index + 1).padStart(2, "0")}
              </p>
              <div className={`relative z-10 flex flex-1 flex-col items-center justify-center px-2 text-center ${corner ? "pb-40 md:pb-44" : "pb-16"}`}>
                <h3 className="max-w-3xl font-display text-[clamp(1.7rem,3.6vw,3.15rem)] font-semibold leading-[1.05] tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-5 max-w-xl text-base leading-snug text-white/90 md:text-lg">{item.body}</p>
              </div>
              {corner ? (
                <Link href="#offers" aria-label="See the offer" className="absolute bottom-5 right-5 w-[132px] md:bottom-7 md:right-7 md:w-[180px]">
                  <Image
                    src={corner.src}
                    alt={corner.alt}
                    width={653}
                    height={819}
                    className="h-auto w-full drop-shadow-[0_18px_28px_rgba(0,0,0,.35)]"
                  />
                </Link>
              ) : (
                <Link
                  href="#offers"
                  className="absolute bottom-6 right-6 flex h-[90px] w-[90px] flex-col items-center justify-center rounded-full bg-white text-center text-sm font-medium leading-tight text-[#000364]"
                >
                  See
                  <br />
                  offer
                </Link>
              )}
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
