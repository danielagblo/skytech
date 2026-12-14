const data = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      name: "Skytech Ghana",
      url: "https://skytechghana.com",
      description:
        "Looking for expert web design in Ghana? Skytech Ghana is a top website development company in Accra building fast, SEO-ready websites, mobile apps, and online stores.",
      email: "hello@Skytechghana.com",
      telephone: "+233538311626",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Accra",
        addressCountry: "GH",
      },
      areaServed: "GH",
      knowsAbout: [
        "Business digital development",
        "IT services",
        "Digital consulting",
        "Digital advertising",
        "Website development",
        "Mobile app development",
      ],
    },
    {
      "@type": "WebSite",
      name: "Skytech Ghana",
      url: "https://skytechghana.com",
    },
  ],
};

export default function SiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
