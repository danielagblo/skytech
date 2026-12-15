"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { INVOICE_PAGE } from "@/lib/crm/invoice-template";

/** One shared page size for the on-screen preview and the PDF capture. */
export const PREVIEW_PAGE_WIDTH = 720;
export const PREVIEW_PAGE_HEIGHT = Math.round(
  (PREVIEW_PAGE_WIDTH * INVOICE_PAGE.height) / INVOICE_PAGE.width,
);

/**
 * Shows a fixed-width page at its real size, then scales it down so the
 * whole page stays on screen. The page element itself is not scaled, so a
 * PDF capture of the article still records the full document.
 */
export function FittedPage({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, width: 720, height: 0 });

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const page = pageRef.current;
    if (!frame || !page) return;

    const measure = () => {
      const viewport = window.visualViewport;
      const viewWidth = viewport?.width || window.innerWidth;
      const viewHeight = viewport?.height || window.innerHeight;
      // Stay at one size on a maximized window. Only shrink when the window is smaller.
      const availableWidth = Math.min(460, viewWidth - 48);
      const availableHeight = Math.max(240, viewHeight - 210);
      const scale = Math.min(
        availableWidth / PREVIEW_PAGE_WIDTH,
        availableHeight / PREVIEW_PAGE_HEIGHT,
      );
      setFit({
        scale,
        width: Math.round(PREVIEW_PAGE_WIDTH * scale),
        height: Math.round(PREVIEW_PAGE_HEIGHT * scale),
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={frameRef} className="flex h-full max-h-full w-full items-start justify-center overflow-hidden">
      <div className="relative overflow-hidden" style={{ width: fit.width, height: fit.height || undefined }}>
        <div
          ref={pageRef}
          className={fit.height ? "absolute left-0 top-0" : "relative"}
          style={{ transform: `scale(${fit.scale})`, transformOrigin: "top left" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
