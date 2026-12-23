import GalleryClient from './GalleryClient';
import { getProjects } from "../../lib/projects";

export const metadata = {
  title: "Gallery - Skytech Ghana",
  description: "Websites Skytech Ghana built for companies, with a page for each live site.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const projects = await getProjects();

  return (
    <GalleryClient projects={projects} />
  );
}
