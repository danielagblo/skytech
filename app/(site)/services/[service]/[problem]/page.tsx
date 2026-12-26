import { notFound } from "next/navigation";
import ServiceProblemPage from "@/components/skytech/sections/pages/ServiceProblemPage";
import {
  SERVICE_PROBLEM_PAGES,
  serviceProblemPage,
} from "@/lib/service-problem-pages";

export const dynamic = "force-dynamic";

interface ProblemPageProps {
  params: Promise<{ service: string; problem: string }>;
}

export function generateStaticParams() {
  return SERVICE_PROBLEM_PAGES.map((page) => ({
    service: page.serviceSlug,
    problem: page.slug,
  }));
}

export async function generateMetadata({ params }: ProblemPageProps) {
  const { service, problem } = await params;
  const page = serviceProblemPage(service, problem);
  if (!page) return {};
  const title = `${page.title} | Skytech Ghana`;
  return {
    title: { absolute: title },
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      title,
      description: page.description,
      url: page.path,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
    },
  };
}

export default async function ProblemPage({ params }: ProblemPageProps) {
  const { service, problem } = await params;
  const page = serviceProblemPage(service, problem);
  if (!page) notFound();
  return <ServiceProblemPage page={page} />;
}
