"use client";

import WhatsAppOfferForm from "@/components/skytech/sections/landing/WhatsAppOfferForm";
import { LEAD_SERVICES } from "@/lib/crm-options";
import type { ServiceMenu } from "@/lib/crm/service-offers";

const SERVICE_LEAD: Record<string, (typeof LEAD_SERVICES)[number]> = {
  website: "Website + SEO",
  seo: "SEO",
  "virtual-tour": "Virtual tour website",
  crm: "Customers management software (CRM)",
  "mobile-app": "Mobile App",
  ecommerce: "Website + SEO",
};

export default function ServiceContactForm({
  slug,
  menus,
  whatsapp,
}: {
  slug: string;
  menus?: ServiceMenu[];
  whatsapp?: string;
}) {
  const initialService = SERVICE_LEAD[slug];

  return (
    <section id="enquire" className="relative scroll-mt-28 px-3 pb-4 md:px-5">
      <div className="mx-auto max-w-[1180px] rounded-[28px] bg-[#F5F6FB] px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto w-full min-w-0 max-w-3xl">
          <WhatsAppOfferForm
            title=""
            showBrand={false}
            showReturn={false}
            showWhatsAppLabel={false}
            subtitle=""
            contactFlow
            initialService={initialService}
            fieldsPerStep={1}
            menus={menus}
            whatsappNumber={whatsapp}
          />
        </div>
      </div>
    </section>
  );
}
