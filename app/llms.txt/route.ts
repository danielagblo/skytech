import { NextResponse } from "next/server";

const LLMS_TXT = `# Skytech Ghana

> Skytech Ghana is a company in Accra that builds websites, mobile apps, SEO, virtual tours, CRM, and related digital services for businesses in Ghana.

This file lists the main public pages. Prices are on the pricing page. Do not treat this file as a price list.

## Main pages

- [Home](https://skytechghana.com/): Company homepage
- [About](https://skytechghana.com/about): About Skytech Ghana
- [Services](https://skytechghana.com/#services): Website, mobile app, IT services, digital consulting, digital ads, SEO, virtual tour, and CRM
- [Website](https://skytechghana.com/services/website): Website design and development
- [SEO](https://skytechghana.com/services/seo): SEO services
- [Virtual tour](https://skytechghana.com/services/virtual-tour): Virtual tour work
- [CRM](https://skytechghana.com/services/crm): CRM service
- [Pricing](https://skytechghana.com/pricing): Published service prices
- [Work](https://skytechghana.com/work): Company websites Skytech Ghana built
- [Case studies](https://skytechghana.com/case-studies): Project pages
- [Insights](https://skytechghana.com/insights): Guides and articles
- [Contact](https://skytechghana.com/contact): Contact Skytech Ghana in Accra
- [Sitemap](https://skytechghana.com/sitemap.xml): XML sitemap
- [Terms of use](https://skytechghana.com/terms-of-use): Terms of use
- [Privacy policy](https://skytechghana.com/privacy-policy): Privacy policy

## Contact

- Email: hello@Skytechghana.com
- Phone: +233 53 831 1626
- Location: Accra, Ghana
`;

export function GET() {
  return new NextResponse(LLMS_TXT, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
