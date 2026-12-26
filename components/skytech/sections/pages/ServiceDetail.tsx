import Image from "next/image";
import Link from "next/link";
import FilmNav from "@/components/skytech/layout/FilmNav";
import ServiceOffers from "@/components/skytech/sections/ServiceOffers";
import SeoStack from "@/components/skytech/sections/pages/SeoStack";
import ServiceContactForm from "@/components/skytech/sections/pages/ServiceContactForm";
import ServiceProblemsIndex from "@/components/skytech/sections/pages/ServiceProblemsIndex";
import { getServiceMenus } from "@/app/lib/pricing-display";
import { getSettings } from "@/app/lib/settings";
import { SERVICE_MENUS, type ServiceKey } from "@/lib/crm/service-offers";
import type { ServiceDetail as ServiceDetailContent } from "@/components/skytech/sections/pages/service-details";

async function offersFor(menuId: ServiceKey) {
  const menus = await getServiceMenus();
  const found = menus.filter((menu) => menu.id === menuId);
  return found.length ? found : SERVICE_MENUS.filter((menu) => menu.id === menuId);
}

export default async function ServiceDetail({ detail }: { detail: ServiceDetailContent }) {
  const [offers, settings, menus] = await Promise.all([
    detail.menuId ? offersFor(detail.menuId) : Promise.resolve(null),
    getSettings(),
    getServiceMenus(),
  ]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: detail.jsonLd.name,
        serviceType: detail.jsonLd.serviceType,
        url: `https://skytechghana.com/services/${detail.slug}`,
        description: detail.jsonLd.description,
        provider: {
          "@type": "Organization",
          name: "Skytech Ghana",
          url: "https://skytechghana.com",
        },
        areaServed: "GH",
        ...(detail.jsonLd.offer
          ? {
              offers: {
                "@type": "Offer",
                price: detail.jsonLd.offer.price,
                priceCurrency: "GHS",
                description: detail.jsonLd.offer.description,
              },
            }
          : {}),
      },
      {
        "@type": "FAQPage",
        mainEntity: detail.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  const expectSection = (
    <section className="relative px-3 pb-4 md:px-5">
      <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:px-12 md:py-12">
        <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">What to expect</h2>
        <div className={`mt-8 grid gap-x-12 gap-y-8 ${detail.expect.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {detail.expect.map((item, index) => (
            <article key={item.title} className="border-t border-[#000364]/12 pt-6">
              <p className="font-display text-sm font-semibold tracking-[0.18em] text-[#1C4B9A]">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3
                className={`mt-3 font-display text-[1.65rem] font-medium leading-[1.12] tracking-tight ${
                  detail.expect.length > 2 ? "md:min-h-[3.75rem]" : ""
                }`}
              >
                {item.title}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-black/70">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );

  const faqSection = (
    <section className="mx-auto mt-14 max-w-[1180px]">
      <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">{detail.kicker} questions</h2>
      <div className="mt-6 grid gap-3">
        {detail.faqs.map((faq) => (
          <details key={faq.question} className="group rounded-[24px] bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 font-display text-xl font-medium tracking-tight [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#E4E7F4] text-lg leading-none text-[#000364] group-open:hidden" aria-hidden>
                +
              </span>
              <span className="hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-[#000364] text-lg leading-none text-white group-open:grid" aria-hidden>
                –
              </span>
            </summary>
            <p className="px-6 pb-6 text-sm leading-relaxed text-black/65">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );

  const offerSection = (
    <section id="offers" className="mx-auto mt-14 max-w-[1180px] scroll-mt-28">
      <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">{detail.offerHeading}</h2>
      {offers ? (
        <div className="mt-6">
          <ServiceOffers menus={offers} initial={detail.menuId} enquireHref="#enquire" />
        </div>
      ) : (
        <div className="mt-6 rounded-[28px] bg-white p-8">
          <p className="max-w-xl text-sm leading-relaxed text-black/65 md:text-base">
            Tell us what you sell and the step a customer should take. We will say what to do first, and what can wait.
          </p>
          <a
            href="#enquire"
            className="mt-6 inline-flex rounded-full bg-[#1C4B9A] px-5 py-2.5 text-sm font-medium text-white"
          >
            Tell us what you need
          </a>
        </div>
      )}
    </section>
  );

  const problemByService: Record<string, [string, string]> = {
    website: [
      "You don't have a website. Nobody can buy from you, or pay for your service.",
      "If they cannot ask, book, or pay, you are not making that money.",
    ],
    ecommerce: [
      "The product is on the page. The payment is still in a chat.",
      "If they cannot pay on the store, you are not getting that sale.",
    ],
    "mobile-app": [
      "The customer is on their phone. The job is still on paper.",
      "If they cannot pay, book, or check the status in the app, you lose the repeat.",
    ],
    software: [
      "The work is split across chats, sheets, and memory.",
      "If the team cannot see the same record, the job stalls.",
    ],
    "virtual-tour": [
      "A guest cannot see the room. They book the place they can.",
      "If they cannot walk it before they pay, you are not getting that booking.",
    ],
    crm: [
      "Your customers are stuck in chats. Nobody knows who to call next.",
      "If the name, the request, and the payment are split, you lose the sale you already started.",
    ],
    "digital-consulting": [
      "You are about to buy everything at once.",
      "If the budget is gone before the first sale, you are not making that money.",
    ],
    "digital-ads": [
      "You are paying for a click. The page cannot take the sale.",
      "If they cannot ask, book, or pay, you paid for a visit that cannot buy.",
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
            <p className="mt-10 text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">{detail.kicker}</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-tight md:text-6xl">
              {detail.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/65">{detail.lead}</p>
            {detail.slug === "website" ? (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-black/60">
                Comparing companies? Read{" "}
                <Link href="/insights/top-website-development-companies-in-ghana" className="underline">
                  how to judge the top website development companies in Ghana
                </Link>
                .
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3 pb-4">
              <a href="#offers" className="rounded-full bg-[#1C4B9A] px-5 py-2.5 text-sm font-medium text-white">
                See the offer
              </a>
              <a
                href="#enquire"
                className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-medium text-[#000364]"
              >
                Tell us what you need
              </a>
              <a href="/#services" className="rounded-full px-5 py-2.5 text-sm font-medium text-[#000364]">
                All services
              </a>
            </div>
          </div>
        </section>

        <SeoStack
          items={detail.includes}
          label={detail.kicker}
          problem={problemByService[detail.slug]}
          corner={
            detail.media?.fit === "contain" ? { src: detail.media.src, alt: detail.media.alt } : undefined
          }
        />

        {detail.media && detail.media.fit !== "contain" ? (
          <section className="relative px-3 pb-4 md:px-5">
            <div className="relative mx-auto h-72 max-w-[1180px] overflow-hidden rounded-[28px] shadow-[0_20px_60px_rgba(20,20,20,.06)] md:h-[420px]">
              {detail.media.kind === "video" ? (
                <video
                  src={detail.media.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 h-full w-full object-cover"
                  aria-label={detail.media.alt}
                />
              ) : (
                <Image src={detail.media.src} alt={detail.media.alt} fill className="object-cover object-left" sizes="1180px" />
              )}
            </div>
          </section>
        ) : null}

        {expectSection}

        <ServiceProblemsIndex slug={detail.slug} label={detail.kicker} />

        <section className="relative px-3 pb-4 md:px-5">
          <div className="mx-auto max-w-[1180px] rounded-[28px] bg-[#F5F6FB] px-6 py-12 md:px-10 [&>section]:mt-0">
            {offerSection}
          </div>
        </section>

        <ServiceContactForm slug={detail.slug} menus={menus} whatsapp={settings.whatsapp} />

        <section className="relative px-3 pb-16 md:px-5 [&>section]:mt-0">
          {faqSection}
        </section>
      </article>
  );
}
