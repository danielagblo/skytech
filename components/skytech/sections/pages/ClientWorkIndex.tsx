import Image from "next/image";
import Link from "next/link";
import { CLIENT_WORK } from "@/app/lib/client-work";

export default function ClientWorkIndex() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Companies we built websites for",
    url: "https://skytechghana.com/work",
    description:
      "Websites Skytech Ghana built for companies in Ghana, each with its own page and a link to the live site.",
    isPartOf: { "@type": "WebSite", name: "Skytech Ghana", url: "https://skytechghana.com" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: CLIENT_WORK.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `https://skytechghana.com/work/${item.slug}`,
        name: item.name,
      })),
    },
  };

  return (
    <div className="px-5 pb-16 pt-8 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="mx-auto max-w-[1180px]">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Our work</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
          Companies we built websites for
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60">
          These are companies we built websites for. Each company has its own page, a plain account of the live site, and a link to the website itself. These pages sit apart from the blog.
        </p>
      </header>

      <div className="mx-auto mt-10 grid max-w-[1180px] gap-5 md:grid-cols-2">
        {CLIENT_WORK.map((item) => (
          <article key={item.slug} className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_rgba(20,20,20,.06)]">
            <Link href={`/work/${item.slug}`} className="block">
              <div className="relative aspect-[16/10] bg-[#E4E7F4]">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  className="object-cover object-top"
                  sizes="(min-width: 768px) 560px, 100vw"
                />
              </div>
              <div className="px-6 py-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C4B9A]">{item.sector}</p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-[#000364]">{item.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-black/65">{item.lead}</p>
                <p className="mt-4 text-sm font-medium text-[#1C4B9A]">{item.name} website</p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
