import Image from "next/image";
import Link from "next/link";
import { relatedClientWork, type ClientWork } from "@/app/lib/client-work";

export default function ClientWorkDetail({ item }: { item: ClientWork }) {
  const related = relatedClientWork(item.slug);
  const pageUrl = `https://skytechghana.com/work/${item.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: item.h1,
        url: pageUrl,
        description: item.metaDescription,
        isPartOf: { "@type": "WebSite", name: "Skytech Ghana", url: "https://skytechghana.com" },
        about: {
          "@type": "Organization",
          name: item.name,
          url: item.url,
        },
        creator: {
          "@type": "Organization",
          name: "Skytech Ghana",
          url: "https://skytechghana.com",
        },
        primaryImageOfPage: `https://skytechghana.com${item.image}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: item.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <div className="px-5 pb-16 pt-8 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="mx-auto max-w-[1180px]">
        <p className="text-sm">
          <Link href="/work" className="font-medium text-[#1C4B9A]">
            Companies we built websites for
          </Link>
        </p>
        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">{item.sector}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
          {item.h1}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60">{item.lead}</p>
        <p className="mt-3 text-sm text-black/50">
          {item.location} · {item.host}
        </p>

        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[28px] bg-[#E4E7F4]">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            preload
            className="object-cover object-top"
            sizes="(min-width: 1180px) 1100px, 100vw"
          />
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-[28px] bg-white p-6 md:p-10">
            <div className="space-y-5 text-base leading-relaxed text-black/70 md:text-lg">
              {item.summary.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <h2 className="mt-10 font-display text-3xl font-medium tracking-tight">What the {item.name} website shows</h2>
            <div className="mt-6 space-y-6">
              {item.siteShows.map((section) => (
                <section key={section.title}>
                  <h3 className="font-display text-xl font-medium tracking-tight text-[#000364]">{section.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-black/70">{section.body}</p>
                </section>
              ))}
            </div>

            <h2 className="mt-10 font-display text-3xl font-medium tracking-tight">{item.name} questions</h2>
            <div className="mt-5 divide-y divide-black/10">
              {item.faqs.map((faq) => (
                <details key={faq.question} className="py-4">
                  <summary className="cursor-pointer list-none font-medium text-[#000364]">{faq.question}</summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-black/65 md:text-base">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[28px] bg-white p-6">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Live website</h2>
              <p className="mt-3 text-sm leading-relaxed text-black/65">
                Open the live {item.name} website that Skytech Ghana built.
              </p>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex rounded-full bg-[#1C4B9A] px-5 py-3 text-sm font-medium text-white"
              >
                Visit {item.host}
              </a>
            </div>
            <div className="rounded-[28px] bg-white p-6">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Start a project</h2>
              <p className="mt-3 text-sm leading-relaxed text-black/65">
                If you need a website for your company, tell Skytech Ghana what the site should do.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex rounded-full border border-black/10 px-5 py-3 text-sm font-medium text-[#000364]"
              >
                Contact Skytech Ghana
              </Link>
            </div>
          </aside>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-3xl font-medium tracking-tight">Other companies we built websites for</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {related.map((other) => (
              <Link
                key={other.slug}
                href={`/work/${other.slug}`}
                className="overflow-hidden rounded-[24px] bg-white shadow-[0_16px_40px_rgba(20,20,20,.05)]"
              >
                <div className="relative aspect-[16/10] bg-[#E4E7F4]">
                  <Image
                    src={other.image}
                    alt={other.imageAlt}
                    fill
                    className="object-cover object-top"
                    sizes="(min-width: 768px) 360px, 100vw"
                  />
                </div>
                <div className="px-5 py-4">
                  <p className="font-medium text-[#000364]">{other.name} website</p>
                  <p className="mt-1 text-sm text-black/55">{other.sector}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
