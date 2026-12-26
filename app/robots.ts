import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://skytechghana.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/crm", "/login", "/admin", "/api", "/alert-sounds"],
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: ["/dashboard", "/crm", "/login", "/admin", "/api", "/alert-sounds"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

