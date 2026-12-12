import React from "react";
export const dynamic = "force-dynamic";
import { getAffiliates } from "../lib/affiliates";
import { getTestimonials } from "../lib/testimonials";
import { getServiceMenus } from "../lib/pricing-display";
import { getFilmServices } from "../lib/services";
import { getHomeStatements } from "../lib/home-statements";

import FilmHome from "../../components/skytech/sections/home/FilmHome";

export const metadata = {
  title: "Skytech Ghana | Digital Development, IT Services, and Digital Ads",
  description:
    "Skytech Ghana is a professional business digital development company in Accra. IT services experts for websites, mobile apps, and CRM. Digital consulting and digital ads strategists.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [partnersData, testimonials, menus, filmServices, homeStatements] =
    await Promise.all([
      getAffiliates(),
      getTestimonials(),
      getServiceMenus(),
      getFilmServices(),
      getHomeStatements(),
    ]);
  const allPartners = (partnersData || []).filter((p) => p?.logoUrl || p?.name);
  const reviews = (testimonials || [])
    .filter((item) => item?.quote)
    .map((item) => ({
      result: item.company || "Customer story",
      quote: item.quote,
      name: item.author || "Client",
      company: item.company || "Ghana",
    }));
  return (
    <FilmHome
      partners={allPartners}
      reviews={reviews}
      menus={menus}
      services={filmServices.services}
      statements={homeStatements.statements}
    />
  );
}
