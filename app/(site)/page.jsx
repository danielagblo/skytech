import React from "react";
export const dynamic = "force-dynamic";
import { getAffiliates } from "../lib/affiliates";
import { getTestimonials } from "../lib/testimonials";
import { getServiceMenus } from "../lib/pricing-display";
import { getFilmServices } from "../lib/services";
import { getHomeStatements } from "../lib/home-statements";

import FilmHome from "../../components/skytech/sections/home/FilmHome";

const homeTitle = "Skytech Ghana | Web Design & Website Development in Accra";
const homeDescription =
  "Looking for expert web design in Ghana? Skytech Ghana is a top website development company in Accra building fast, SEO-ready websites, mobile apps, and online stores.";

export const metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
  },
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
