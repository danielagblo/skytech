import CaseStudiesClient from './CaseStudiesClient';
import { getProjects } from "../../lib/projects";

export const metadata = {
  title: "Case Studies | Skytech Ghana Portfolio",
  description: "Websites Skytech Ghana built for companies, with a page for each live site.",
};

export const dynamic = "force-dynamic";

export default async function CaseStudiesPage() {
  const projects = await getProjects();
  
  return (
    <CaseStudiesClient projects={projects} />
  );
}
