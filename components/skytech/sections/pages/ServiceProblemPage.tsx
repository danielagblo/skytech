import Link from "next/link";
import FilmNav from "@/components/skytech/layout/FilmNav";
import type { ServiceProblemPage as ServiceProblemPageContent } from "@/lib/service-problem-pages";
import { serviceProblemPagesForSlug } from "@/lib/service-problem-pages";

export default function ServiceProblemPage({ page }: { page: ServiceProblemPageContent }) {
  const related = serviceProblemPagesForSlug(page.serviceSlug).filter((item) => item.slug !== page.slug);
  const faqs = [
    {
      question: page.problem,
      answer: page.fixes.join(" "),
    },
    {
      question: `How does Skytech Ghana fix this ${page.serviceLabel} problem?`,
      answer: page.fixes[0],
    },
    {
      question: "Where are the prices?",
      answer: "Published offers are on the pricing page. The enquiry form on the service page asks for the budget that fits this fix.",
    },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: page.title,
        description: page.description,
        url: `https://skytechghana.com${page.path}`,
        isPartOf: { "@type": "WebSite", name: "Skytech Ghana", url: "https://skytechghana.com" },
        about: {
          "@type": "Service",
          name: page.serviceLabel,
          url: `https://skytechghana.com/services/${page.serviceSlug}`,
          provider: { "@type": "Organization", name: "Skytech Ghana", url: "https://skytechghana.com" },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://skytechghana.com/" },
          {
            "@type": "ListItem",
            position: 2,
            name: page.serviceLabel,
            item: `https://skytechghana.com/services/${page.serviceSlug}`,
          },
          { "@type": "ListItem", position: 3, name: page.title, item: `https://skytechghana.com${page.path}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <article className="relative bg-[#E4E7F4] text-[#000364]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 10%, transparent 0 46px, rgba(255,255,255,.65) 47px, transparent 48px), radial-gradient(circle at 80% 90%, transparent 0 70px, rgba(255,255,255,.7) 71px, transparent 72px)",
          backgroundSize: "280px 180px, 360px 240px",
        }}
      />
      <section className="relative px-3 pb-4 pt-3 md:px-5 md:pt-5">
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-[#F5F6FB] px-5 py-6 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:px-8 md:py-8">
          <FilmNav />
          <p className="mt-10 text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">
            {page.serviceLabel} problem
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-6xl">
            {page.problem}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/65">{page.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3 pb-4">
            <Link
              href={`/services/${page.serviceSlug}#enquire`}
              className="rounded-full bg-[#1C4B9A] px-5 py-2.5 text-sm font-medium text-white"
            >
              Tell us what you need
            </Link>
            <Link
              href={`/services/${page.serviceSlug}`}
              className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-medium text-[#000364]"
            >
              {page.serviceLabel} service
            </Link>
            <Link href="/pricing" className="rounded-full px-5 py-2.5 text-sm font-medium text-[#000364]">
              See pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="relative px-3 pb-4 md:px-5">
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:px-12 md:py-12">
          <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">Our fix</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {page.fixes.map((fix, index) => (
              <article key={fix} className="border-t border-[#000364]/12 pt-6">
                <p className="font-display text-sm font-semibold tracking-[0.18em] text-[#1C4B9A]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 text-base leading-relaxed text-black/70">{fix}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative px-3 pb-4 md:px-5">
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-[#F5F6FB] px-6 py-8 md:px-12 md:py-10">
          <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">Start with this problem</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/70">
            Open the {page.serviceLabel} page and choose this problem on the enquiry form. Published prices stay on the pricing page.
          </p>
          <Link
            href={`/services/${page.serviceSlug}#enquire`}
            className="mt-6 inline-flex rounded-full bg-[#1C4B9A] px-5 py-2.5 text-sm font-medium text-white"
          >
            Tell us what you need
          </Link>
        </div>
      </section>

      {related.length ? (
        <section className="relative px-3 pb-16 md:px-5">
          <div className="mx-auto max-w-[1180px]">
            <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">
              Other {page.serviceLabel} problems
            </h2>
            <div className="mt-6 grid gap-3">
              {related.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className="rounded-[24px] bg-white px-5 py-4 text-[#000364]"
                >
                  <h3 className="font-display text-xl font-medium tracking-tight">{item.problem}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
