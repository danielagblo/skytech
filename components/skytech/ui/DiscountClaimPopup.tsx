"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { getWhatsAppUrl, WHATSAPP_NUMBER } from "@/app/lib/whatsapp";

gsap.registerPlugin(useGSAP);

export type DiscountClaimPayload = {
  email?: string;
  name?: string;
  message?: string;
  number?: string;
};

const DISCOUNT_PERCENT = 10;
const COUPON_CODE = "SKYTECH10";
const EXIT_MS = 320;

function GiftIllustration() {
  return (
    <svg viewBox="0 0 160 140" className="h-[7.5rem] w-[7.5rem]" aria-hidden>
      <ellipse cx="80" cy="128" rx="42" ry="8" fill="#000364" opacity="0.08" />
      <rect x="38" y="62" width="84" height="58" rx="8" fill="#e85d5d" />
      <rect x="38" y="62" width="84" height="14" rx="4" fill="#d44848" />
      <rect x="72" y="62" width="16" height="58" fill="#f5c542" />
      <rect x="38" y="84" width="84" height="12" fill="#f5c542" />
      <path
        d="M80 62c-10-18-28-22-34-10-4 8 2 16 14 18 8 1 16-2 20-8z"
        fill="#f5c542"
      />
      <path
        d="M80 62c10-18 28-22 34-10 4 8-2 16-14 18-8 1-16-2-20-8z"
        fill="#f5c542"
      />
      <circle cx="80" cy="58" r="6" fill="#e85d5d" />
      <path
        d="M28 48c8-2 14 6 12 14M132 44c-7 1-12 8-10 15M46 34c4 6-1 12-8 12M118 36c-3 7 2 12 8 11"
        fill="none"
        stroke="#f5c542"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="24" cy="58" r="4" fill="#e85d5d" />
      <circle cx="136" cy="62" r="3.5" fill="#f5c542" />
      <circle cx="48" cy="28" r="3" fill="#e85d5d" />
      <circle cx="112" cy="26" r="4" fill="#f5c542" />
      <path d="M64 22c6 1 8 7 4 11" fill="none" stroke="#e85d5d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M104 20c-5 2-7 8-3 12" fill="none" stroke="#f5c542" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function DiscountClaimPopup({
  isOpen,
  onClose,
  payload,
}: {
  isOpen: boolean;
  onClose: () => void;
  payload: DiscountClaimPayload | null;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const giftRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(isOpen);
  const [email, setEmail] = useState(payload?.email || "");
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setEmail(payload?.email || "");
      setClaiming(false);
      return;
    }
    if (!mounted) return;
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [isOpen, mounted, payload?.email]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  useGSAP(
    () => {
      if (!mounted || !backdropRef.current || !cardRef.current) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const backdrop = backdropRef.current;
      const card = cardRef.current;
      const gift = giftRef.current;

      if (!isOpen) {
        if (reduce) {
          gsap.set([backdrop, card, gift], { opacity: 0 });
          return;
        }
        gsap
          .timeline({ defaults: { ease: "power3.in" } })
          .to(gift, { y: -12, opacity: 0, scale: 0.85, duration: 0.22 }, 0)
          .to(card, { y: 16, opacity: 0, scale: 0.94, duration: 0.28 }, 0)
          .to(backdrop, { opacity: 0, duration: 0.26 }, 0);
        return;
      }

      if (reduce) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(card, { opacity: 1, y: 0, scale: 1 });
        gsap.set(gift, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      gsap.set(backdrop, { opacity: 0 });
      gsap.set(card, { opacity: 0, y: 28, scale: 0.92 });
      gsap.set(gift, { opacity: 0, y: -18, scale: 0.7, rotationOrigin: "50% 80%" });

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(backdrop, { opacity: 1, duration: 0.36 }, 0)
        .to(card, { opacity: 1, y: 0, scale: 1, duration: 0.48 }, 0.06)
        .to(
          gift,
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" },
          0.12,
        );
    },
    { dependencies: [mounted, isOpen], scope: rootRef },
  );

  const claim = () => {
    const mail = email.trim();
    if (!mail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) || claiming) return;
    setClaiming(true);

    const baseMessage = payload?.message?.trim();
    const claimNote = [
      baseMessage || "Hi Skytech Ghana — I'd like to claim the 10% welcome discount.",
      "",
      `Coupon: ${COUPON_CODE} (${DISCOUNT_PERCENT}% off)`,
      `Email for discount: ${mail}`,
    ].join("\n");

    const url = getWhatsAppUrl(payload?.number || WHATSAPP_NUMBER, claimNote);
    // Prefer a real clickable navigation so popup blockers don't swallow the claim.
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    onClose();
  };

  if (!mounted) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-[90]" role="dialog" aria-modal="true">
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-[#1a1b3a]/72 backdrop-blur-[2px]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, transparent 0, transparent 28%, rgba(255,255,255,0.035) 29%, transparent 30%)",
          backgroundSize: "42px 42px",
        }}
      />

      <div className="absolute inset-0 flex items-center justify-center px-5 py-10">
        <div className="relative w-full max-w-[22rem]">
          <div className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-[58%]">
            <div ref={giftRef}>
              <GiftIllustration />
            </div>
          </div>

          <div
            ref={cardRef}
            onClick={(event) => event.stopPropagation()}
            className="relative overflow-hidden rounded-[28px] bg-white px-7 pb-7 pt-[4.75rem] shadow-[0_28px_80px_rgba(20,20,20,0.28)]"
          >
            <div className="text-center">
              <p className="text-sm font-medium text-[#000364]/70">Save up to</p>
              <p className="mt-1 font-display text-[4.25rem] font-bold leading-none tracking-tight text-[#e85d5d]">
                {DISCOUNT_PERCENT}%
              </p>
              <p className="mt-2 text-base font-medium text-[#000364]/75">off in your next order</p>
            </div>

            <label className="mt-7 block">
              <span className="sr-only">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your mail here"
                className="w-full rounded-full border-0 bg-[#f2f2f4] px-5 py-3.5 text-sm text-[#000364] outline-none ring-0 placeholder:text-[#000364]/35 focus:bg-[#ececef]"
              />
            </label>

            <button
              type="button"
              onClick={claim}
              disabled={claiming}
              className="mt-3 w-full rounded-full bg-[#1C4B9A] px-5 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-[#163E82] disabled:opacity-60"
            >
              {claiming ? "Opening…" : "Get it"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#000364]/55 underline underline-offset-4 transition hover:text-[#000364]"
            >
              No, thanks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
