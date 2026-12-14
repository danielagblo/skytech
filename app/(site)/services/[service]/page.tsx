import { notFound } from "next/navigation";
import ServiceDetail from "@/components/skytech/sections/pages/ServiceDetail";
import { serviceDetail, serviceDetails } from "@/components/skytech/sections/pages/service-details";

export const dynamic = "force-dynamic";

interface ServicePageProps {
  params: Promise<{ service: string }>;
}

export function generateStaticParams() {
  return serviceDetails.map((detail) => ({ service: detail.slug }));
}

export async function generateMetadata({ params }: ServicePageProps) {
  const { service } = await params;
  const detail = serviceDetail(service);
  if (!detail) return {};
  return {
    title: { absolute: detail.metaTitle },
    description: detail.metaDescription,
    alternates: { canonical: `/services/${detail.slug}` },
    openGraph: {
      title: detail.metaTitle,
      description: detail.metaDescription,
      url: `/services/${detail.slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: detail.metaTitle,
      description: detail.metaDescription,
    },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { service } = await params;
  const detail = serviceDetail(service);
  if (!detail) notFound();
  return <ServiceDetail detail={detail} />;
}
