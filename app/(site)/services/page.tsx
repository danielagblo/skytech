import FilmServices from "@/components/skytech/sections/pages/FilmServices";
import { getLatestBlogPosts } from "@/app/lib/blog";
import { getFilmServices } from "@/app/lib/services";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services | Skytech Ghana",
  description:
    "IT services from Skytech Ghana in Accra: websites, mobile apps, SEO, CRM, and virtual tours, plus digital consulting and digital ads strategy.",
};

export default async function ServicesPage() {
  const [posts, content] = await Promise.all([getLatestBlogPosts(3), getFilmServices()]);
  return <FilmServices posts={posts} services={content.services} steps={content.steps} />;
}
