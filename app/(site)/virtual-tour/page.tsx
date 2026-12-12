import ServiceOffers from "@/components/skytech/sections/ServiceOffers";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";
import { getServiceMenus } from "@/app/lib/pricing-display";
import { SERVICE_MENUS } from "@/lib/crm/service-offers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Virtual tour | Skytech Ghana",
  description:
    "A virtual tour from Skytech Ghana lets a guest walk the room before they pay the deposit. Built in Accra for hospitality, hotels, apartments, Airbnb, event centres, and real estate. One space is GH₵8,799.",
  alternates: { canonical: "/virtual-tour" },
};

const industries = ["Hospitality", "Hotels", "Apartments", "Airbnb", "Event centres", "Real estate"];

export default async function VirtualTourPage() {
  const menus = await getServiceMenus();
  const tour = menus.filter((menu) => menu.id === "tour");
  const offers = tour.length ? tour : SERVICE_MENUS.filter((menu) => menu.id === "tour");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Virtual tour",
    serviceType: "Virtual tour",
    url: "https://skytechghana.com/virtual-tour",
    description:
      "A guest, a buyer, or an organiser moves through the space before they arrive. Built in Accra for hospitality and property.",
    provider: {
      "@type": "Organization",
      name: "Skytech Ghana",
      url: "https://skytechghana.com",
    },
    areaServed: "GH",
    offers: {
      "@type": "Offer",
      price: "8799",
      priceCurrency: "GHS",
      description: "One space",
    },
  };

  return (
    <div className="px-5 pb-16 pt-8 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="mx-auto max-w-[1180px]">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Virtual tour</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-6xl">
          Walk the room before you book.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/65">
          A guest who cannot walk the room books the place that lets them. Our virtual tour lets them move through the space before they pay the deposit.
        </p>
      </header>

      <div className="mx-auto mt-8 grid max-w-[1180px] items-center gap-8 md:grid-cols-[1.05fr_.95fr]">
        <div>
          <p className="max-w-md text-sm leading-relaxed text-black/70 md:text-base">
            A guest, a buyer, or an organiser moves through the space before they arrive. Built for hospitality and property, and embedded on the website.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {industries.map((industry) => (
              <span key={industry} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#000364]">
                {industry}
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
        <div className="relative h-72 overflow-hidden rounded-[24px] md:h-[420px]">
          <video
            src="/videos/virtual-tour.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
            aria-label="A walk through a property before you book"
          />
        </div>
      </div>

      <section id="offers" className="mx-auto mt-14 max-w-[1180px] scroll-mt-28">
        <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">The offer</h2>
        <div className="mt-6">
          <ServiceOffers menus={offers} initial="tour" />
        </div>
      </section>
    </div>
  );
}
