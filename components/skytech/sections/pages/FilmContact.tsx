"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRise } from "@/components/skytech/motion/useRise";
import WhatsAppOfferForm from "@/components/skytech/sections/landing/WhatsAppOfferForm";
import type { ServiceMenu } from "@/lib/crm/service-offers";

gsap.registerPlugin(useGSAP);

export default function FilmContact({
  whatsapp,
  menus,
}: {
  contactEmail?: string;
  contactPhone?: string;
  whatsapp?: string;
  siteName?: string;
  menus?: ServiceMenu[];
}) {
  const ref = useRise<HTMLDivElement>();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-board]",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
      );
    });
    return () => motion.revert();
  }, { scope: root });

  return (
    <div ref={ref} className="flex h-full min-h-0 flex-1 flex-col px-3 pb-3 pt-2 md:px-4 md:pb-4">
      <div ref={root} className="flex min-h-0 flex-1 flex-col">
        <div
          data-board
          className="flex h-full min-h-[32rem] min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 py-6 md:min-h-0 md:px-10 md:py-8"
        >
          <h1 className="sr-only">Contact Skytech Ghana</h1>
          <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-1 flex-col">
            <WhatsAppOfferForm
              title=""
              showBrand={false}
              showReturn={false}
              showWhatsAppLabel={false}
              subtitle=""
              contactFlow
              fieldsPerStep={1}
              menus={menus}
              whatsappNumber={whatsapp}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
