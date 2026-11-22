import PricingRedirect from "./PricingRedirect";

export const metadata = {
  title: "Pricing | Skytech Ghana",
  description: "Pricing by service: website, mobile app, SEO, virtual tour, and CRM.",
};

/** Old /pricing URLs land on the homepage pricing section. */
export default function PricingPage() {
  return <PricingRedirect />;
}
