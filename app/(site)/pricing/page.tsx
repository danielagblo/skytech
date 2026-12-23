import ServiceOffers from "@/components/skytech/sections/ServiceOffers";
import { getServiceMenus } from "@/app/lib/pricing-display";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pricing | Skytech Ghana",
  description:
    "Website, mobile app, SEO, virtual tour, and CRM prices from Skytech Ghana in Accra. The lines on the page are the lines on the invoice.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const menus = await getServiceMenus();

  return (
    <div className="px-5 pb-16 pt-8 md:px-8">
      <header className="mx-auto max-w-[1180px]">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Pricing</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
          Choose the offer that fits.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60">
          Choose the offer that fits the work. Websites, mobile apps, search, virtual tours, and customer management software. Built in Accra, and still looked after after launch.
        </p>
      </header>
      <div className="mx-auto mt-8 max-w-[1180px]">
        <ServiceOffers menus={menus} />
      </div>
    </div>
  );
}
