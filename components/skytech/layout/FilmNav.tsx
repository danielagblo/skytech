"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";

gsap.registerPlugin(useGSAP);

const links = [
  { href: "/about", label: "About" },
  { href: "/#services", label: "Services", hash: "services" },
  { href: "/#pricing", label: "Pricing", hash: "pricing" },
  { href: "/work", label: "Work" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
] as const;

export default function FilmNav({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const serviceParts = pathname.split("/").filter(Boolean);
  const enquireHref =
    serviceParts[0] === "services" && serviceParts.length >= 3
      ? `/services/${serviceParts[1]}#enquire`
      : "#enquire";
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [panelTop, setPanelTop] = useState(72);
  const [stuck, setStuck] = useState(false);
  const [slotHeight, setSlotHeight] = useState(0);
  const stuckRef = useRef(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash.replace(/^#/, ""));
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    const apply = (y: number) => {
      const next = y > 28;
      if (next === stuckRef.current) return;
      if (next && barRef.current) setSlotHeight(barRef.current.offsetHeight);
      stuckRef.current = next;
      setStuck(next);
    };
    apply(window.scrollY || 0);
    const onScroll = () => apply(window.scrollY || 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLenis((lenis) => {
    const next = lenis.scroll > 28;
    if (next === stuckRef.current) return;
    if (next && barRef.current) setSlotHeight(barRef.current.offsetHeight);
    stuckRef.current = next;
    setStuck(next);
  });

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const bottom = barRef.current?.getBoundingClientRect().bottom ?? 72;
      setPanelTop(Math.round(bottom + 8));
    };
    place();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useGSAP(
    () => {
      if (!open || !overlayRef.current || !panelRef.current) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set(overlayRef.current, { opacity: 1 });
        gsap.set(panelRef.current, { opacity: 1, y: 0 });
        gsap.set("[data-mobile-link]", { opacity: 1, y: 0 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.28 }, 0)
        .fromTo(
          panelRef.current,
          { opacity: 0, y: -14, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4 },
          0.04,
        )
        .fromTo(
          "[data-mobile-link]",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.32, stagger: 0.045 },
          0.12,
        );
    },
    { dependencies: [open] },
  );

  const scrollToHash = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return false;
    if (lenis) lenis.scrollTo(target, { offset: -24 });
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `/#${id}`);
    setHash(id);
    return true;
  };

  const onHashClick = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setOpen(false);
    if (pathname === "/") {
      scrollToHash(id);
      return;
    }
    // Full navigation keeps the hash; App Router often drops it on soft navigations.
    window.location.assign(`/#${id}`);
  };

  const chrome = (
      <div ref={barRef} className={`flex items-center justify-between ${stuck ? "gap-2" : "gap-3"}`}>
        <Link href="/" aria-label="Skytech Ghana home" className="inline-flex items-center transition hover:opacity-80">
          <span className="sr-only">Skytech Ghana home</span>
          <Image
            src="/skytech-lockup-clear.png"
            alt="Skytech Ghana"
            width={853}
            height={225}
            priority
            unoptimized
            className={stuck ? "h-7 w-auto md:h-8" : "h-9 w-auto md:h-11"}
          />
        </Link>
        <div className="flex items-center gap-2">
          <nav className={`hidden items-center gap-1 rounded-full bg-white/80 text-[#000364] md:flex ${stuck ? "px-1.5 py-1 text-[13px]" : "px-2 py-1 text-sm"}`}>
            {links.map((item) => {
              const itemHash = "hash" in item ? item.hash : "";
              const active = itemHash
                ? pathname === "/" && hash === itemHash
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return itemHash ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={onHashClick(itemHash)}
                  className={`rounded-full px-3 py-1.5 ${active ? "bg-[#1C4B9A] text-white" : "hover:bg-black/5"}`}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3 py-1.5 ${active ? "bg-[#1C4B9A] text-white" : "hover:bg-black/5"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            className={`rounded-full bg-white font-medium text-[#000364] shadow-sm transition md:hidden ${stuck ? "px-3 py-1 text-[13px]" : "px-3.5 py-1.5 text-sm"}`}
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
  );

  return (
    <div className={`relative ${open ? "z-[70]" : "z-40"} ${className}`}>
      {stuck ? <div aria-hidden style={{ height: slotHeight || 44 }} /> : chrome}
      {stuck && typeof document !== "undefined"
        ? createPortal(
            <div className="pointer-events-none fixed inset-x-0 top-0 z-[90] px-3 pt-2 md:px-5 md:pt-3">
              <div className="pointer-events-auto mx-auto max-w-[1180px] rounded-full border border-black/[0.06] bg-[#F5F6FB]/95 px-3 py-1.5 shadow-[0_12px_40px_rgba(0,3,100,.14)] backdrop-blur-md md:px-4">
                {chrome}
              </div>
            </div>,
            document.body,
          )
        : null}

      {open && typeof document !== "undefined"
        ? createPortal(
        <div
          className="fixed inset-x-0 bottom-0 z-[100] md:hidden"
          style={{ top: panelTop }}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div
            ref={overlayRef}
            className="absolute inset-0 bg-[#000364]/40"
            onClick={() => setOpen(false)}
          />
          <nav
            id="mobile-nav-panel"
            ref={panelRef}
            className="absolute left-3 right-3 top-0 overflow-y-auto rounded-[22px] border border-black/[0.06] bg-[#F5F6FB] p-2 shadow-[0_24px_60px_rgba(0,3,100,.18)] sm:left-5 sm:right-5"
            style={{ maxHeight: `calc(100dvh - ${panelTop}px - 12px)` }}
          >
            <div className="flex flex-col gap-0.5">
              {links.map((item) => {
                const itemHash = "hash" in item ? item.hash : "";
                const active = itemHash
                  ? pathname === "/" && hash === itemHash
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return itemHash ? (
                  <a
                    key={item.href}
                    data-mobile-link
                    href={item.href}
                    onClick={onHashClick(itemHash)}
                    className={`rounded-2xl px-4 py-3.5 text-[15px] font-medium transition ${
                      active
                        ? "bg-[#1C4B9A] text-white"
                        : "text-[#000364] hover:bg-white/80 active:bg-white"
                    }`}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.href}
                    data-mobile-link
                    href={item.href}
                    className={`rounded-2xl px-4 py-3.5 text-[15px] font-medium transition ${
                      active
                        ? "bg-[#1C4B9A] text-white"
                        : "text-[#000364] hover:bg-white/80 active:bg-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-2 border-t border-black/8 p-2">
              {pathname.startsWith("/services/") ? (
                <a
                  href={enquireHref}
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center rounded-2xl bg-[#1C4B9A] px-4 py-3 text-sm font-medium text-white"
                >
                  Tell us what you need
                </a>
              ) : (
                <BookMeetingButton className="flex w-full items-center justify-center rounded-2xl bg-[#1C4B9A] px-4 py-3 text-sm font-medium text-white">
                  Book a meeting
                </BookMeetingButton>
              )}
            </div>
          </nav>
        </div>,
        document.body,
      )
        : null}
    </div>
  );
}
