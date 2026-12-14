import Image from "next/image";
import Link from "next/link";
import FilmNav from "@/components/skytech/layout/FilmNav";
import BookMeetingButton from "@/components/skytech/ui/BookMeetingButton";
import type { HangMember } from "@/components/skytech/sections/home/TeamHang";

const who = [
  {
    title: "The same people",
    body: "You meet us on the first call. Those are the people who still answer a year later. The job is not passed to a stranger once it is paid for.",
  },
  {
    title: "Plain talk",
    body: "We say what should happen now, and what can wait. If something is a bad idea for the business, we say so before the work starts.",
  },
  {
    title: "Here in Accra",
    body: "Skytech Ghana is an Accra company. When you call, you are calling us. The conversation does not leave for a supplier you have never met.",
  },
];

export default function FilmAbout({ members = [] }: { members?: HangMember[] }) {
  const people = members.filter((member) => member.name);

  return (
    <article className="relative bg-[#E4E7F4] text-[#000364]">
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
        <div className="mx-auto max-w-[1180px] overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#1C4B9A_0%,#000364_100%)] text-white shadow-[0_20px_60px_rgba(20,20,20,.08)]">
          <div className="px-5 pt-5 md:px-7 md:pt-6">
            <FilmNav />
          </div>
          <div className="grid items-end gap-8 px-5 pb-8 pt-10 md:grid-cols-[1.15fr_.85fr] md:px-8 md:pb-12 md:pt-14">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">About us</p>
              <h1 className="mt-3 max-w-xl font-display text-[clamp(2.4rem,5vw,4.4rem)] font-medium leading-[0.98] tracking-tight">
                A company you can still call.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80">
                Skytech Ghana is us, in Accra. We are the people on the first call, and the people who still pick up after the work is done. You are not introduced to another company halfway through.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <BookMeetingButton className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#000364]">
                  Book a meeting
                </BookMeetingButton>
                <Link href="/contact" className="rounded-full bg-black/20 px-5 py-2.5 text-sm font-medium text-white">
                  Contact us
                </Link>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-white/75 md:pb-2 md:justify-self-end md:text-right">
              Businesses stay with us because they know who they are talking to. The name on the invoice is the name that answers.
            </p>
          </div>
        </div>
      </section>

      <section className="relative px-3 pb-4 md:px-5">
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:px-12 md:py-12">
          <h2 className="max-w-lg font-display text-3xl font-medium tracking-tight md:text-4xl">Who you are talking to</h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-black/60">
            We are a company, not a handoff. The brief, the build, and the years after it stay with the same people.
          </p>
          <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-3">
            {who.map((item, index) => (
              <article key={item.title} className="border-t border-[#000364]/12 pt-6">
                <p className="font-display text-sm font-semibold tracking-[0.18em] text-[#1C4B9A]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 font-display text-[1.65rem] font-medium leading-[1.12] tracking-tight">{item.title}</h3>
                <p className="mt-4 text-base leading-relaxed text-black/70">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative px-3 pb-4 md:px-5">
        <div className="mx-auto grid max-w-[1180px] items-center gap-8 rounded-[28px] bg-[#F5F6FB] px-6 py-8 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:grid-cols-[0.78fr_1.22fr] md:px-10 md:py-10">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-[24px] bg-[#eceae4]">
            <Image
              src="/images/founder-portrait.jpg"
              alt="Founder of Skytech Ghana"
              fill
              className="object-cover object-[68%_18%]"
              sizes="300px"
            />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">From the founder</p>
            <h2 className="mt-3 font-display text-3xl font-medium tracking-tight md:text-4xl">We do not leave after the job.</h2>
            <div className="mt-6 space-y-5 text-base leading-relaxed text-black/75">
              <p>
                Skytech Ghana exists so a business has one company to know. You should not have to explain yourself again to someone new every time something needs a change.
              </p>
              <p>
                Year after year, people come back because they can still reach us. Support is how we work, not a favour we add at the end. Your growth is the point of the relationship.
              </p>
              <p>If you call in month six, it is still us.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-3 pb-4 md:px-5">
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-[#000364] px-6 py-8 text-white md:px-12 md:py-12">
          <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">What we are like to work with</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <article className="border-t border-white/20 pt-5">
              <h3 className="font-display text-2xl font-medium tracking-tight">We listen first</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                The first meeting is about your business, not a catalogue. We ask what you need done, and we wait until that is clear.
              </p>
            </article>
            <article className="border-t border-white/20 pt-5">
              <h3 className="font-display text-2xl font-medium tracking-tight">We stay in the room</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                You are not moved from a salesperson to a builder to a help desk. The company you hired is the company that remains.
              </p>
            </article>
            <article className="border-t border-white/20 pt-5">
              <h3 className="font-display text-2xl font-medium tracking-tight">We are easy to reach</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                A question after the work should get an answer from Skytech Ghana. That is the standard we hold ourselves to.
              </p>
            </article>
          </div>
        </div>
      </section>

      {people.length > 0 ? (
        <section className="relative px-3 pb-16 md:px-5">
          <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(20,20,20,.06)] md:px-12 md:py-12">
            <h2 className="font-display text-3xl font-medium tracking-tight md:text-4xl">The people</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {people.map((person) => (
                <article key={person.name} className="overflow-hidden rounded-[24px] bg-[#F5F6FB]">
                  {person.image ? (
                    <div className="relative aspect-[4/5]">
                      <Image src={person.image} alt="" fill className="object-cover" sizes="360px" />
                    </div>
                  ) : null}
                  <div className="p-5">
                    <h3 className="font-display text-2xl font-medium tracking-tight">{person.name}</h3>
                    {person.role ? <p className="mt-1 text-sm text-black/50">{person.role}</p> : null}
                    {person.bio ? <p className="mt-3 text-sm leading-relaxed text-black/70">{person.bio}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="h-12" />
      )}
    </article>
  );
}
