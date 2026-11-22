"use client";

import { useEffect } from "react";

export default function PricingRedirect() {
  useEffect(() => {
    window.location.replace("/#pricing");
  }, []);

  return (
    <div className="flex min-h-[50vh] items-center justify-center px-5 text-sm text-black/45">
      Opening pricing…
    </div>
  );
}
