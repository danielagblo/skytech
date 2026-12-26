import Link from "next/link";
import { serviceProblemPagesForSlug } from "@/lib/service-problem-pages";

export default function ServiceProblemsIndex({
  slug,
  label,
}: {
  slug: string;
  label: string;
}) {
  const pages = serviceProblemPagesForSlug(slug);
  if (!pages.length) return null;

  return (
    <section className="relative px-3 pb-4 md:px-5">
      <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:px-12 md:py-12">
        <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">
          {label} problems we fix
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/70">
          These are the problems a customer can choose on the enquiry form. Each one has its own page, with the fix written out.
        </p>
        <div className="mt-8 grid gap-3">
          {pages.map((page) => (
            <Link
              key={page.path}
              href={page.path}
              className="rounded-[24px] bg-[#F5F6FB] px-5 py-4 text-[#000364] transition hover:bg-[#E4E7F4]"
            >
              <h3 className="font-display text-xl font-medium tracking-tight">{page.problem}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/60">{page.fixes[0]}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
