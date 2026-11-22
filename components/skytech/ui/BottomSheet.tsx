"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const EXIT_MS = 380;
const DRAG_CLOSE_THRESHOLD = 110;
const DRAG_EXPAND_THRESHOLD = 70;
const MOBILE_DEFAULT_HEIGHT = 82;
const MOBILE_FULL_HEIGHT = 100;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function BottomSheet({ isOpen, onClose, children }: BottomSheetProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(isOpen);
  const [isDesktop, setIsDesktop] = useState(false);
  const [mobileHeight, setMobileHeight] = useState(MOBILE_DEFAULT_HEIGHT);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(MOBILE_DEFAULT_HEIGHT);
  const dragDeltaY = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setMobileHeight(MOBILE_DEFAULT_HEIGHT);
      setIsDragging(false);
      return;
    }
    if (!mounted) return;
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [isOpen, mounted]);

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
      if (!mounted || !backdropRef.current || !panelRef.current) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const backdrop = backdropRef.current;
      const panel = panelRef.current;

      if (!isOpen) {
        if (reduce) {
          gsap.set(backdrop, { opacity: 0 });
          gsap.set(panel, { opacity: 0, y: isDesktop ? 0 : "100%", scale: isDesktop ? 0.96 : 1 });
          return;
        }
        gsap
          .timeline({ defaults: { ease: "power3.in" } })
          .to(panel, {
            y: isDesktop ? 18 : "100%",
            opacity: 0,
            scale: isDesktop ? 0.96 : 1,
            duration: 0.32,
          }, 0)
          .to(backdrop, { opacity: 0, duration: 0.28 }, 0);
        return;
      }

      if (reduce) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(panel, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      gsap.set(backdrop, { opacity: 0 });
      gsap.set(panel, {
        opacity: 0,
        y: isDesktop ? 28 : "108%",
        scale: isDesktop ? 0.94 : 1,
        transformOrigin: "center bottom",
      });

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(backdrop, { opacity: 1, duration: 0.38 }, 0)
        .to(panel, { opacity: 1, y: 0, scale: 1, duration: 0.5 }, 0.05);
    },
    { dependencies: [mounted, isOpen, isDesktop], scope: rootRef },
  );

  const handlePointerDown = (event: React.PointerEvent) => {
    if (isDesktop) return;
    dragStartY.current = event.clientY;
    dragStartHeight.current = mobileHeight;
    dragDeltaY.current = 0;
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const onPointerMove = (event: PointerEvent) => {
      const delta = event.clientY - dragStartY.current;
      dragDeltaY.current = delta;
      const deltaHeight = (delta / window.innerHeight) * 100;
      setMobileHeight(
        clamp(dragStartHeight.current - deltaHeight, MOBILE_DEFAULT_HEIGHT, MOBILE_FULL_HEIGHT),
      );
    };

    const onPointerUp = () => {
      setIsDragging(false);
      if (dragDeltaY.current < -DRAG_EXPAND_THRESHOLD) {
        setMobileHeight(MOBILE_FULL_HEIGHT);
        return;
      }
      if (dragDeltaY.current > DRAG_CLOSE_THRESHOLD) {
        if (dragStartHeight.current > MOBILE_DEFAULT_HEIGHT + 1) {
          setMobileHeight(MOBILE_DEFAULT_HEIGHT);
        } else {
          onClose();
        }
        return;
      }
      setMobileHeight(
        dragStartHeight.current > MOBILE_DEFAULT_HEIGHT + 1
          ? MOBILE_FULL_HEIGHT
          : MOBILE_DEFAULT_HEIGHT,
      );
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isDragging, onClose]);

  if (!mounted) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-[80]" role="dialog" aria-modal="true">
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-[#161616]/55 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef}
        onClick={(event) => event.stopPropagation()}
        style={
          isDesktop
            ? undefined
            : {
                height: `${mobileHeight}vh`,
                transition: isDragging ? "none" : "height 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              }
        }
        className="absolute inset-x-0 bottom-0 flex max-h-[100dvh] flex-col overflow-hidden rounded-t-[28px] bg-[#f6f6f4] shadow-[0_-24px_80px_rgba(20,20,20,0.18)] md:inset-0 md:m-auto md:h-fit md:max-h-[86vh] md:w-full md:max-w-[28rem] md:rounded-[28px] md:shadow-[0_28px_80px_rgba(20,20,20,0.2)]"
      >
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#d5f5a8] via-[#8dce3a] to-[#b7dff6]" />

        <div className="relative shrink-0 px-5 pt-3 md:px-7 md:pt-5">
          <div
            onPointerDown={handlePointerDown}
            className="mx-auto mb-1 flex w-full cursor-grab touch-none justify-center active:cursor-grabbing md:hidden"
          >
            <span className="h-1.5 w-11 rounded-full bg-black/15" />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white text-[#161616] transition hover:bg-[#161616] hover:text-white md:right-5 md:top-5"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2 md:px-7 md:pb-7 md:pt-1">
          {children}
        </div>
      </div>
    </div>
  );
}
