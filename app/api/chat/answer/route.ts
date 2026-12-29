import { answerChatQuestion } from "@/lib/chat-knowledge";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: unknown };
    const question = typeof body.question === "string" ? body.question.trim() : "";

    if (!question) {
      return Response.json({ error: "Question is required." }, { status: 400 });
    }
    if (question.length > 300) {
      return Response.json({ error: "Question is too long." }, { status: 400 });
    }

    const hit = await answerChatQuestion(question);
    if (!hit) {
      return Response.json({
        found: false,
        answer:
          "I could not find that in our published answers. You can ask another question, or continue the enquiry.",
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
