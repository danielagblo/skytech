import { answerChatQuestion } from "@/lib/chat-knowledge";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: unknown; history?: unknown };
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const history = Array.isArray(body.history)
      ? body.history.filter((item): item is string => typeof item === "string").slice(-6)
      : [];

    if (!question) {
      return Response.json({ error: "Question is required." }, { status: 400 });
    }
    if (question.length > 300) {
      return Response.json({ error: "Question is too long." }, { status: 400 });
    }

    const hit = await answerChatQuestion(question, history);
    if (!hit) {
      return Response.json({
        found: false,
        answer:
          "I can help with websites, SEO, CRM, prices, and how to start. Ask one of those, or choose a service below.",
      });
    }

    return Response.json({
      found: true,
      answer: hit.answer,
      question: hit.question,
      href: hit.href ?? null,
      source: hit.source,
    });
  } catch (error) {
    console.error("Chat answer lookup failed:", error);
    return Response.json(
      { error: "Could not check our answers just now." },
      { status: 500 },
    );
  }
}
