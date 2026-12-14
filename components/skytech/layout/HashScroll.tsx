"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";

/** Scroll to homepage hash targets (e.g. /#pricing) after route changes. */
export default function HashScroll() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if (pathname !== "/") return;

    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;

    let tries = 0;
    let timer = 0;

    const go = () => {
      const target = document.getElementById(id);
      if (!target) {
        if (tries++ < 30) timer = window.setTimeout(go, 100);
        return;
      }
      if (lenis) lenis.scrollTo(target, { offset: -24, immediate: false });
      else target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const start = () => {
      timer = window.setTimeout(go, 40);
    };

    if (document.documentElement.classList.contains("home-scroll-hold")) {
      window.addEventListener("skytech:home-ready", start, { once: true });
    } else {
      start();
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("skytech:home-ready", start);
    };
  }, [pathname, lenis]);

  useEffect(() => {
    const onHash = () => {
      if (pathname !== "/") return;
      const id = window.location.hash.replace(/^#/, "");
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { offset: -24 });
      else target.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [pathname, lenis]);

  return null;
}
