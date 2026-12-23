import { notFound } from "next/navigation";
import ClientWorkDetail from "@/components/skytech/sections/pages/ClientWorkDetail";
import { CLIENT_WORK, clientWorkBySlug } from "@/app/lib/client-work";

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CLIENT_WORK.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: WorkPageProps) {
  const { slug } = await params;
  const item = clientWorkBySlug(slug);
  if (!item) return {};
  return {
    title: { absolute: item.metaTitle },
    description: item.metaDescription,
    alternates: { canonical: `/work/${item.slug}` },
    openGraph: {
      title: item.metaTitle,
      description: item.metaDescription,
      url: `/work/${item.slug}`,
      type: "website",
      images: [{ url: item.image, alt: item.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: item.metaTitle,
      description: item.metaDescription,
    },
  };
}

export default async function WorkDetailPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const item = clientWorkBySlug(slug);
  if (!item) notFound();
  return <ClientWorkDetail item={item} />;
}
