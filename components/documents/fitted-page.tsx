"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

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
      const naturalWidth = page.offsetWidth || 720;
      const naturalHeight = page.offsetHeight;
      const availableWidth = frame.clientWidth;
      const availableHeight = frame.clientHeight;
      if (!naturalWidth || !naturalHeight || !availableWidth || !availableHeight) return;
      const scale = Math.min(1, availableWidth / naturalWidth, availableHeight / naturalHeight);
      setFit({
        scale,
        width: Math.round(naturalWidth * scale),
        height: Math.round(naturalHeight * scale),
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(page);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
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
