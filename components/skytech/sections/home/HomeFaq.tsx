const faqs = [
  {
    question: "Where is Skytech Ghana based?",
    answer: "Skytech Ghana works from Accra, Ghana. You can call or write from the contact page.",
  },
  {
    question: "How much does a website cost?",
    answer: "The current offers and prices are on the pricing page. The lines on the offer are the lines on the invoice.",
  },
  {
    question: "What does Skytech Ghana build?",
    answer: "Websites, search, virtual tours, customer management software, digital consulting, and digital ads.",
  },
  {
    question: "Does the work stop after launch?",
    answer: "No. After launch, the work stays with Skytech Ghana. You can still call the same company.",
  },
  {
    question: "How do I start?",
    answer: "Book a meeting from this page, or send a message from the contact page.",
  },
  {
    question: "Where can I see past work?",
    answer: "Past work is on the case studies page.",
  },
];

export const homeFaqs = faqs;

export default function HomeFaq() {
  return (
    <section className="relative px-3 pb-4 md:px-5">
      <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white px-6 py-12 md:px-10">
        <h2 className="max-w-xl font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-5xl">
          Questions people ask
        </h2>
        <div className="mt-8 divide-y divide-black/10">
          {faqs.map((item) => (
            <details key={item.question} className="group py-4">
              <summary className="cursor-pointer list-none font-medium text-[#000364]">
                {item.question}
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-black/65 md:text-base">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-black/60">
          <a href="/pricing" className="font-medium text-[#1C4B9A] underline underline-offset-4">
            See pricing
          </a>
          {" · "}
          <a href="/case-studies" className="font-medium text-[#1C4B9A] underline underline-offset-4">
            Case studies
          </a>
          {" · "}
          <a href="/contact" className="font-medium text-[#1C4B9A] underline underline-offset-4">
            Contact Skytech Ghana
          </a>
        </p>
      </div>
    </section>
  );
}
