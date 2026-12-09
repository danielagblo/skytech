const data = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Skytech Ghana",
      url: "https://skytechghana.com",
      email: "hello@Skytechghana.com",
      telephone: "+233538311626",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Accra",
        addressCountry: "GH",
      },
      areaServed: "GH",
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
