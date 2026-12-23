"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export interface CustomerStory {
  result: string;
  quote: string;
  name: string;
  company: string;
  image?: string;
  position?: string;
}

const fallback: CustomerStory[] = [
  {
    result: "Still here after launch",
    quote: "The site went live, and Skytech Ghana was still answering the next month.",
    name: "Accord Industrial",
    company: "Website client",
  },
  {
    result: "A site that takes the booking",
    quote: "Customers can see the offer and take the next step without calling the office first.",
    name: "Atlas Rent-A-Car",
    company: "Accra",
  },
  {
    result: "Search that keeps working",
    quote: "The launch week was not the finish. The site is still how new clients find us.",
    name: "Kambel Consult",
    company: "Accra",
  },
  {
    result: "Care for the year",
    quote: "Website, hosting, and the person who answers stayed in one place.",
    name: "Star Pace",
    company: "Website client",
  },
  {
    result: "Care after the invoice",
    quote: "We were not handed to a stranger once the site was paid for.",
    name: "Bricsky",
    company: "Accra",
  },
];

function Stars() {
  return (
    <div className="mt-4 flex items-center justify-center gap-1" aria-hidden="true">
      {Array.from({ length: 5 }, (_, star) => (
        <svg key={star} viewBox="0 0 20 20" className="size-[18px] fill-[#F5B301]">
          <path d="M10 1.5l2.2 4.7 5.1.7-3.7 3.6.9 5.1L10 13.2 5.5 15.6l.9-5.1L2.7 6.9l5.1-.7L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewFace({ story }: { story: CustomerStory }) {
  return (
    <article className="flex h-full min-h-[240px] flex-col rounded-[28px] bg-white px-6 py-8 text-center shadow-[0_18px_44px_rgba(15,23,42,.1)]">
      <p className="font-display text-lg font-semibold tracking-tight text-[#111827]">— {story.name}</p>
      <p className="mt-1 text-sm leading-snug text-black/45">{story.company}</p>
      <Stars />
      <p className="mt-4 text-sm leading-relaxed text-[#1f2937]">“{story.quote}”</p>
    </article>
  );
}

const uniqueStories = (stories: CustomerStory[]) => {
  const seen = new Set<string>();
  const unique: CustomerStory[] = [];
  for (let index = 0; index < stories.length; index += 1) {
    const story = stories[index];
    const key = `${story.name} ${story.quote}`.replace(/\s+/g, " ").trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(story);
  }
  return unique;
};

export default function CustomerSay({ stories = [] }: { stories?: CustomerStory[] }) {
  const list = uniqueStories(stories.length > 0 ? stories : fallback);
  const root = useRef<HTMLElement>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = list.length;

  useGSAP(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || paused || count < 2) return;
    const play = () => {
      timer.current?.kill();
      timer.current = gsap.delayedCall(4.6, () => {
        setIndex((value) => (value + 1) % count);
        play();
      });
    };
    play();
    return () => timer.current?.kill();
  }, { scope: root, dependencies: [index, paused, count] });

  const at = (offset: number) => list[(index + offset + count) % count];
  const previous = at(-1);
  const current = at(0);
  const upcoming = at(1);
  const cards =
    count >= 3
      ? [
          { story: previous, side: true },
          { story: current, side: false },
          { story: upcoming, side: true },
        ]
      : count === 2
        ? [
            { story: current, side: false },
            { story: at(1), side: true },
          ]
        : [{ story: current, side: false }];

  const step = (direction: number) => {
    setIndex((value) => (value + direction + count) % count);
  };

  return (
    <section
      id="reviews"
      ref={root}
      className="relative px-3 pb-4 md:px-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[28px] bg-white px-4 py-12 md:px-10 md:py-16">
        <svg viewBox="0 0 24 24" aria-hidden className="absolute left-[12%] top-10 hidden size-6 text-[#111827] md:block">
          <path fill="currentColor" d="M12 0l1.5 8.2L22 12l-8.5 1.8L12 22l-1.5-8.2L2 12l8.5-1.8L12 0z" />
        </svg>
        <svg viewBox="0 0 24 24" aria-hidden className="absolute right-[14%] top-16 hidden size-4 text-[#111827] md:block">
          <path fill="currentColor" d="M12 0l1.5 8.2L22 12l-8.5 1.8L12 22l-1.5-8.2L2 12l8.5-1.8L12 0z" />
        </svg>

        <h2 className="mx-auto max-w-xl text-center font-display text-4xl font-medium leading-[1.05] tracking-tight text-[#111827] md:text-5xl">
          What customers say.
        </h2>

        <div className={`mx-auto mt-12 grid max-w-[980px] items-stretch gap-5 ${cards.length > 1 ? "md:grid-cols-3" : "max-w-md"}`}>
          {cards.map((card) =>
            card.side ? (
              <button
                key={`${card.story.name}-${card.story.quote}`}
                type="button"
                className="hidden text-left md:block"
                onClick={() => step(card.story === previous ? -1 : 1)}
                aria-label={`Show ${card.story.name}`}
              >
                <ReviewFace story={card.story} />
              </button>
            ) : (
              <div key={`${card.story.name}-${card.story.quote}`}>
                <ReviewFace story={card.story} />
              </div>
            ),
          )}
        </div>

        <div className="mt-8 flex justify-center gap-1.5">
          {list.map((story, storyIndex) => (
            <button
              key={`${story.name}-${storyIndex}`}
              type="button"
              aria-label={`Show ${story.name}`}
              onClick={() => setIndex(storyIndex)}
              className={`h-1.5 rounded-full transition-all ${storyIndex === index ? "w-7 bg-[#1C4B9A]" : "w-1.5 bg-[#1C4B9A]/25"}`}
            />
          ))}
        </div>

        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            aria-label="Previous review"
            onClick={() => step(-1)}
            className="grid size-11 place-items-center rounded-full border border-black/15 text-[#111827] transition-colors hover:bg-[#F5F6FB]"
          >
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
              <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12.5 4.5L7 10l5.5 5.5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next review"
            onClick={() => step(1)}
            className="grid size-11 place-items-center rounded-full bg-[#111827] text-white transition-colors hover:bg-[#000364]"
          >
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
              <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M7.5 4.5L13 10l-5.5 5.5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
