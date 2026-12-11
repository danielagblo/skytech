import FilmServices from "@/components/skytech/sections/pages/FilmServices";
import { getFilmServices } from "@/app/lib/services";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services | Skytech Ghana",
  description:
    "Skytech Ghana services in Accra: website, mobile app, SEO, virtual tour, CRM, digital consulting, and digital ads.",
};

export default async function ServicesPage() {
  const content = await getFilmServices();
  return <FilmServices services={content.services} steps={content.steps} />;
}
