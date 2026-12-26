import { NextResponse } from "next/server";
import { getAllBlogPosts } from "@/app/lib/blog";
import { FOOTER_GUIDES } from "@/app/lib/footer-guides";
import { GUIDE_LINKS } from "@/app/lib/guide-links";
import { QUERY_GUIDE_LINKS } from "@/app/lib/query-guide-links";
import { CLIENT_WORK } from "@/app/lib/client-work";
import { SERVICE_PROBLEM_PAGES } from "@/lib/service-problem-pages";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = "https://skytechghana.com";
  const posts = await getAllBlogPosts();
  const articleRoutes = Array.from(
    new Set([
      ...posts.map((post) => post.slug).filter(Boolean).map((slug) => `/insights/${slug}`),
      ...FOOTER_GUIDES.map((guide) => guide.path),
      ...GUIDE_LINKS.map((guide) => guide.path),
      ...QUERY_GUIDE_LINKS.map((guide) => guide.path),
    ]),
  );

  const routes = [
    "",
    "/about",
    "/services",
    "/services/security-systems",
    "/services/website",
    "/services/seo",
    "/services/virtual-tour",
    "/services/crm",
    "/services/digital-consulting",
    "/services/digital-ads",
    "/services/ecommerce",
    "/services/mobile-app",
    "/services/software",
    ...SERVICE_PROBLEM_PAGES.map((page) => page.path),
    "/pricing",
    "/insights",
    ...articleRoutes,
    "/gallery",
    "/case-studies",
    "/work",
    ...CLIENT_WORK.map((item) => `/work/${item.slug}`),
    "/faqs",
    "/foundation",
    "/internship",
    "/contact",
    "/sitemap",
    "/privacy-policy",
    "/terms-of-use",
    "/llms.txt",
  ];

  const today = new Date().toISOString().split("T")[0];

  const urls = routes
    .map((route) => {
      const priority = route === "" ? "1.0" : "0.7";
      return `  <url>\n    <loc>${escapeXml(`${baseUrl}${route}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
    },
  });
}