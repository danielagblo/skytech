import { NextRequest, NextResponse } from "next/server";
import { crmExecute, initCrmSchema, newId } from "@/lib/crm/db";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function text(value: unknown, max: number) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  return raw.slice(0, max);
}

export async function OPTIONS() {
  return new NextResponse(null, { headers: corsHeaders });
}

/** Public endpoint for the feedback widget embedded on client websites. */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Send a JSON body." },
        { status: 400, headers: corsHeaders },
      );
    }

    const site = text(body.site || body.siteName || body.client || body.clientName, 255);
    const experience = text(
      body.experience || body.question1 || body.q1,
      2000,
    );
    const offerClear = text(
      body.offerClear || body.offer_clear || body.question2 || body.q2,
      255,
    );
    const improvement = text(
      body.improvement || body.question3 || body.q3,
      4000,
    );
    const message =
      text(body.message || body.feedback || body.comment, 4000) ||
      [experience, offerClear, improvement].filter(Boolean).join("\n");
    const pageUrl = text(body.pageUrl || body.page_url || body.url, 500);
    const email = text(body.email || body.visitorEmail || body.visitor_email, 255);

    if (!site) {
      return NextResponse.json(
        { success: false, message: "site is required so we know which client website sent this." },
        { status: 400, headers: corsHeaders },
      );
    }
    if (!experience && !offerClear && !improvement && message.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Send experience, offer_clear, and improvement.",
        },
        { status: 400, headers: corsHeaders },
      );
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "email is not valid." },
        { status: 400, headers: corsHeaders },
      );
    }

    await initCrmSchema();
    const id = newId();
    const userAgent = text(request.headers.get("user-agent"), 500);

    await crmExecute(
      `INSERT INTO client_feedback (
        id, site_name, page_url, visitor_name, visitor_email, visitor_phone, rating, message, experience, offer_clear, improvement, user_agent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        site,
        pageUrl || null,
        null,
        email || null,
        null,
        null,
        message,
        experience || null,
        offerClear || null,
        improvement || null,
        userAgent || null,
      ],
    );

    return NextResponse.json(
      {
        success: true,
        data: { id },
        message: "Feedback received",
        timestamp: new Date().toISOString(),
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error) {
    console.error("[Public Feedback Error]:", error);
    return NextResponse.json(
      { success: false, message: "Could not save feedback." },
      { status: 500, headers: corsHeaders },
    );
  }
}
