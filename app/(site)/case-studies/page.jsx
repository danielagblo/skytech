import CaseStudiesClient from './CaseStudiesClient';
import { getProjects } from "../../lib/projects";

export const metadata = {
  title: "Case Studies | Skytech Ghana Portfolio",
  description: "Websites Skytech Ghana built for companies, including Peter Edochie Legacy, Atlas Rent-A-Car, Cardinal Immersions, Rickens Group, Accord Industrial Services, Optevas Ghana, and Terra Santa Lodgings.",
};

export const dynamic = "force-dynamic";

export default async function CaseStudiesPage() {
  const projects = await getProjects();
  
  return (
    <CaseStudiesClient projects={projects} />
  );
}
