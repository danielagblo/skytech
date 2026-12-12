import Image from "next/image";
import ServiceOffers from "@/components/skytech/sections/ServiceOffers";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";
import { getServiceMenus } from "@/app/lib/pricing-display";
import { SERVICE_MENUS } from "@/lib/crm/service-offers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customer management software | Skytech Ghana",
  description:
    "Skytech Ghana CRM keeps the customer’s name, what they asked for, and whether they have paid. GH₵200 a month, or GH₵2,400 for the year. Built in Accra.",
  alternates: { canonical: "/customer-management" },
};

const points = ["Customer names", "What they asked for", "Who to follow up", "Paid or not"];

export default async function CustomerManagementPage() {
  const menus = await getServiceMenus();
  const crm = menus.filter((menu) => menu.id === "crm");
  const offers = crm.length ? crm : SERVICE_MENUS.filter((menu) => menu.id === "crm");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Customer management software",
    serviceType: "CRM",
    url: "https://skytechghana.com/customer-management",
    description:
      "When someone calls or writes in, their name stays with what they asked for and whether they have paid.",
    provider: {
      "@type": "Organization",
      name: "Skytech Ghana",
      url: "https://skytechghana.com",
    },
    areaServed: "GH",
    offers: {
      "@type": "Offer",
      price: "200",
      priceCurrency: "GHS",
      description: "GH₵200 a month, or GH₵2,400 for the year",
    },
  };

  return (
    <div className="px-5 pb-16 pt-8 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="mx-auto max-w-[1180px]">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">CRM</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-6xl">
          Keep every customer in one place.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/65">
          Losing a name you already paid to get is how you buy the same customer twice. Our CRM keeps who they are, what they asked for, and whether they have paid.
        </p>
      </header>

      <div className="mx-auto mt-8 grid max-w-[1180px] items-center gap-8 md:grid-cols-[1.05fr_.95fr]">
        <div>
          <p className="max-w-md text-sm leading-relaxed text-black/70 md:text-base">
            When someone calls or writes in, their name stays here with what they asked for and whether they have paid. You always know who needs a follow-up next.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {points.map((point) => (
              <span key={point} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#000364]">
                {point}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#offers" className="rounded-full bg-[#1C4B9A] px-5 py-2.5 text-sm font-medium text-white">
              See the offer
            </a>
            <BookMeetingButton className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-medium text-[#000364]">
              Book a meeting
            </BookMeetingButton>
          </div>
        </div>
        <div className="relative h-64 overflow-hidden rounded-[24px] md:h-[360px]">
          <Image
            src="/images/crm-board-crop.jpg"
            alt="Customer list showing names, requests, and payment status"
            fill
            className="object-cover object-left"
            sizes="(min-width: 768px) 520px, 100vw"
          />
        </div>
      </div>

      <section id="offers" className="mx-auto mt-14 max-w-[1180px] scroll-mt-28">
        <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">The offer</h2>
        <div className="mt-6">
          <ServiceOffers menus={offers} initial="crm" />
        </div>
      </section>
    </div>
  );
}
