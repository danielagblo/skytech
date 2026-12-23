import ClientWorkIndex from "@/components/skytech/sections/pages/ClientWorkIndex";

export const metadata = {
  title: "Companies We Built Websites For | Skytech Ghana",
  description:
    "See the companies Skytech Ghana built websites for, with a page for each live site and a link to the work.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Companies We Built Websites For | Skytech Ghana",
    description:
      "See the companies Skytech Ghana built websites for, with a page for each live site and a link to the work.",
    url: "/work",
    type: "website",
  },
};

export default function WorkPage() {
  return <ClientWorkIndex />;
}
