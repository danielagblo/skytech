"use client";

import { useEffect } from "react";

/**
 * Client-side route changes leave pinned homepage animations running and overflow the call stack.
 * A full load opens the next page cleanly.
 */
export default function ReleaseScrollTriggers() {
  useEffect(() => {
    const release = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("/") || href.startsWith("//")) return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      event.preventDefault();
      window.location.assign(url.pathname + url.search + url.hash);
    };

    document.addEventListener("click", release, true);
    return () => document.removeEventListener("click", release, true);
  }, []);

  return null;
}
