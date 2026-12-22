import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatBlogDate, getBlogPostBySlug, getRelatedBlogPosts } from "@/app/lib/blog";
import { CITY_SEARCH_FAQS } from "@/app/lib/city-search-notes";
import { GUIDE_FAQS } from "@/app/lib/guide-articles";
import { WEBSITE_SEARCH_FAQS } from "@/app/lib/website-search-notes";
import { QUERY_GUIDE_FAQS } from "@/app/lib/query-guides";
import LexicalContent from "@/components/skytech/sections/blog/LexicalContent";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};
  return {
    title: `${post.title} | Skytech Ghana`,
    description: post.excerpt,
    alternates: { canonical: `/insights/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `/insights/${slug}`,
      publishedTime: post.publishedAt,
      images: post.coverImage ? [{ url: post.coverImage, alt: post.title }] : undefined,
    },
  };
}

async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) notFound();

  const relatedPosts = await getRelatedBlogPosts(slug, 3);
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: post.author || "Skytech Ghana" },
    publisher: { "@type": "Organization", name: "Skytech Ghana", url: "https://skytechghana.com" },
    mainEntityOfPage: `https://skytechghana.com/insights/${post.slug}`,
    image: post.coverImage ? `https://skytechghana.com${post.coverImage}` : undefined,
  };
  const faqs =
    CITY_SEARCH_FAQS[post.slug] ??
    GUIDE_FAQS[post.slug] ??
    WEBSITE_SEARCH_FAQS[post.slug] ??
    QUERY_GUIDE_FAQS[post.slug] ??
    [];
  const faqLd = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : null;

  return (
    <div className="px-5 pb-16 pt-6 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      {faqLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      ) : null}
      <section>
        <div className="max-w-3xl">
          <Link href="/insights" className="text-sm font-medium">
            Back to insights
          </Link>
          <h1 className="mt-5 font-display text-4xl font-medium tracking-tight md:text-6xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-[#5C574F]">
            <span>{formatBlogDate(post.publishedAt)}</span>
            <span aria-hidden>·</span>
            <span>{post.readTimeMinutes} min read</span>
          </div>
        </div>
        {post.coverImage ? (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-[28px] bg-[#E4E7F4] md:aspect-[21/9]">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              preload
              className="object-cover"
              sizes="(min-width: 1180px) 1100px, 100vw"
            />
          </div>
        ) : null}
      </section>

      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <article className="rounded-[28px] bg-white p-6 md:p-10">
          <div className="space-y-6 text-lg leading-relaxed text-slate-700">
            <LexicalContent content={post.content} />
          </div>
        </article>

        <aside>
          <h2 className="mb-6 text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">
            Other notes
          </h2>
          <div className="space-y-8">
            {relatedPosts.map((related) => (
              <Link
                key={related.slug}
                href={`/insights/${related.slug}`}
                className="group block hover:no-underline"
              >
                {related.coverImage && (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px]">
                    <Image
                      src={related.coverImage}
                      alt={related.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <h3 className="mt-3 font-medium leading-snug text-[#161616]">
                  {related.title}
                </h3>
                <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-slate-600">{related.excerpt}</p>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BlogPostPage;
