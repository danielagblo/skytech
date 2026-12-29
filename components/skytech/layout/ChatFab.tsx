"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Send, X } from "lucide-react";
import { LEAD_INDUSTRIES, LEAD_SERVICES } from "@/lib/crm-options";
import { SERVICE_PROBLEMS } from "@/lib/service-problems";
import { contactBudgetsFor } from "@/lib/contact-budgets";
import {
  SERVICE_MENUS,
  type DisplayOffer,
  type ServiceKey,
  type ServiceMenu,
} from "@/lib/crm/service-offers";
import { WHATSAPP_NUMBER } from "@/app/lib/whatsapp";
import { trackGtagLead } from "@/app/lib/gtag";
import { useDiscountClaim } from "@/components/DiscountClaimModal";
import type { DiscountClaimPayload } from "@/components/skytech/ui/DiscountClaimPopup";

type LeadService = (typeof LEAD_SERVICES)[number];
type LeadIndustry = (typeof LEAD_INDUSTRIES)[number];
type Stage =
  | "service"
  | "problem"
  | "fix"
  | "budget"
  | "timing"
  | "name"
  | "company"
  | "phone"
  | "email"
  | "industry"
  | "done";

type ChatMessage = {
  id: string;
  from: "agent" | "user";
  text: string;
  at: number;
};

type Choice = {
  id: string;
  label: string;
  detail?: string;
};

const SERVICE_FROM_PATH: Record<string, LeadService> = {
  website: "Website + SEO",
  seo: "SEO",
  "virtual-tour": "Virtual tour website",
  crm: "Customers management software (CRM)",
  "mobile-app": "Mobile App",
  ecommerce: "Website + SEO",
};

const FIX_TIMING_OPTIONS = [
  "Immediately",
  "Very Soon",
  "Within a Month",
  "Let's Talk first",
] as const;

const COUNTRY_CODES = [
  { code: "+233", label: "GH +233" },
  { code: "+234", label: "NG +234" },
  { code: "+254", label: "KE +254" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+27", label: "ZA +27" },
  { code: "+91", label: "IN +91" },
  { code: "+971", label: "AE +971" },
] as const;

function emailOk(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function money(amount: number) {
  return `GH₵${amount.toLocaleString("en-GH")}`;
}

function formatOfferPrice(offer: DisplayOffer) {
  if (offer.total == null) return "Priced with the brief";
  return `${money(offer.total)}${offer.period ? ` ${offer.period}` : ""}`;
}

function menuForService(service: LeadService, menus: ServiceMenu[]) {
  const id: ServiceKey =
    service === "SEO"
      ? "seo"
      : service === "Virtual tour website"
        ? "tour"
        : service === "Customers management software (CRM)"
          ? "crm"
          : service === "Mobile App"
            ? "app"
            : "website";
  return menus.find((menu) => menu.id === id) ?? SERVICE_MENUS.find((menu) => menu.id === id) ?? null;
}

function serviceFromPath(pathname: string): LeadService | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "services" || !parts[1]) return null;
  return SERVICE_FROM_PATH[parts[1]] ?? null;
}

function clock(at: number) {
  return new Date(at).toLocaleTimeString("en-GH", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function looksLikeQuestion(value: string) {
  const text = value.trim();
  if (!text) return false;
  if (text.endsWith("?")) return true;
  if (/^(hi|hello|hey|thanks|thank you|help)\b/i.test(text)) return true;
  return /^(how|what|where|when|why|who|which|can|do|does|is|are|will|would|need|want)\b/i.test(text);
}

type ChatbotMood = "idle" | "pressed" | "talking" | "reply";

function ChatbotAvatar({
  size,
  online = false,
  mood = "idle",
}: {
  size: number;
  online?: boolean;
  mood?: ChatbotMood;
}) {
  return (
    <span
      className={`chatbot-avatar chatbot-avatar-${mood} relative inline-flex shrink-0`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        className="pointer-events-none h-full w-full overflow-visible drop-shadow-[0_8px_16px_rgba(0,3,100,0.28)]"
        aria-hidden="true"
      >
        <g className="chatbot-pole">
          <rect x="30.4" y="8.2" width="3.2" height="9.4" rx="1.6" fill="#0F3066" />
          <circle cx="32" cy="6.4" r="3.3" fill="#11316C" />
        </g>
        <rect x="6.5" y="27.5" width="8.5" height="14" rx="4.2" fill="#163B82" />
        <rect x="49" y="27.5" width="8.5" height="14" rx="4.2" fill="#163B82" />
        <path
          d="M14.5 33.5c0-11.2 7.8-18.8 17.5-18.8s17.5 7.6 17.5 18.8v3.2H14.5v-3.2z"
          fill="#163B82"
        />
        <rect x="13.5" y="32.5" width="37" height="22.5" rx="11" fill="#386DCB" />
        <circle cx="24.2" cy="42.2" r="2.5" fill="#fff" />
        <circle cx="39.8" cy="42.2" r="2.5" fill="#fff" />
        <path
          d="M26.2 48.4c1.7 1.8 3.6 2.6 5.8 2.6s4.1-.8 5.8-2.6"
          fill="none"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="24.5" y="54.2" width="15" height="4.2" rx="2.1" fill="#032A6F" />
      </svg>
      {online ? (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#000364] bg-emerald-400" />
      ) : null}
    </span>
  );
}

export default function ChatFab({
  whatsapp,
  menus = SERVICE_MENUS,
}: {
  whatsapp?: string;
  menus?: ServiceMenu[];
}) {
  const pathname = usePathname();
  const { openDiscountClaim } = useDiscountClaim();
  const whatsappNumber = whatsapp || WHATSAPP_NUMBER;
  const pathService = serviceFromPath(pathname);
  const hide = pathname === "/landing" || pathname === "/forms" || pathname === "/contact";

  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [iconPressed, setIconPressed] = useState(false);
  const [iconMood, setIconMood] = useState<ChatbotMood>("idle");
  const [stage, setStage] = useState<Stage>("service");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [countryCode, setCountryCode] = useState("+233");
  const [sending, setSending] = useState(false);

  const [service, setService] = useState<LeadService | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [budgetId, setBudgetId] = useState<string | null>(null);
  const [timing, setTiming] = useState<(typeof FIX_TIMING_OPTIONS)[number] | null>(null);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState<LeadIndustry | null>(null);

  const threadRef = useRef<HTMLDivElement>(null);
  const runId = useRef(0);
  const started = useRef(false);
  const claimRef = useRef<DiscountClaimPayload | null>(null);
  const replyTimer = useRef<number | null>(null);

  const problems = service ? SERVICE_PROBLEMS[service] : null;
  const selectedProblem = problems?.problems.find((item) => item.problem === problem) ?? null;
  const serviceMenu = service ? menuForService(service, menus) : null;
  const budgetList = contactBudgetsFor(service, problem, menus, serviceMenu);
  const selectedBudget = budgetList.offers.find((offer) => offer.id === budgetId) ?? null;
  const phoneDigits = phone.replace(/[^\d]/g, "");
  const fullPhone = `${countryCode}${phoneDigits}`;

  const choices = useMemo<Choice[]>(() => {
    if (typing || sending || stage === "done") return [];
    if (stage === "service") {
      return LEAD_SERVICES.map((item) => ({ id: item, label: item }));
    }
    if (stage === "problem" && problems) {
      return problems.problems.map((item) => ({ id: item.problem, label: item.problem }));
    }
    if (stage === "fix") {
      return [{ id: "confirm-budget", label: "Confirm budget" }];
    }
    if (stage === "budget") {
      return budgetList.offers.map((offer) => ({
        id: offer.id,
        label: offer.name,
        detail: formatOfferPrice(offer),
      }));
    }
    if (stage === "timing") {
      return FIX_TIMING_OPTIONS.map((item) => ({ id: item, label: item }));
    }
    if (stage === "industry") {
      return LEAD_INDUSTRIES.map((item) => ({ id: item, label: item }));
    }
    if (stage === "email") {
      return [{ id: "skip-email", label: "Skip" }];
    }
    return [];
  }, [budgetList.offers, problems, sending, stage, typing]);

  const collectingDetails =
    stage === "name" || stage === "company" || stage === "phone" || stage === "email";
  const composerOpen = open && !typing && !sending;

  const placeholder =
    stage === "name"
      ? "Type your name, or ask a question"
      : stage === "company"
        ? "Type the company name, or ask a question"
        : stage === "phone"
          ? "Type your number, or ask a question"
          : stage === "email"
            ? "Type your email, or skip"
            : "Ask a question";

  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, typing, choices, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    if (!mobile.matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
    };
  }, []);

  if (hide) return null;

  const push = (from: ChatMessage["from"], text: string) => {
    setMessages((current) => [...current, { id: uid(), from, text, at: Date.now() }]);
    if (from === "agent") markReply();
  };

  const markTalking = () => {
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    setIconMood("talking");
  };

  const markReply = () => {
    setIconMood("reply");
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    replyTimer.current = window.setTimeout(() => setIconMood("idle"), 520);
  };

  const pressIcon = () => setIconPressed(true);
  const releaseIcon = () => setIconPressed(false);

  const wait = (ms: number, token: number) =>
    new Promise<boolean>((resolve) => {
      window.setTimeout(() => resolve(runId.current === token), ms);
    });

  const agentSay = async (text: string, token: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTyping(true);
    markTalking();
    const alive = await wait(reduce ? 80 : 720, token);
    if (!alive) return false;
    setTyping(false);
    push("agent", text);
    return wait(reduce ? 40 : 220, token);
  };

  const resetChat = () => {
    runId.current += 1;
    started.current = false;
    setTyping(false);
    setIconPressed(false);
    setIconMood("idle");
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    setStage(pathService ? "problem" : "service");
    setMessages([]);
    setDraft("");
    setError("");
    setSending(false);
    setService(pathService);
    setProblem(null);
    setBudgetId(null);
    setTiming(null);
    setName("");
    setCompany("");
    setPhone("");
    setEmail("");
    setIndustry(null);
    claimRef.current = null;
  };

  const startChat = async () => {
    const token = runId.current;
    started.current = true;
    const first = await agentSay(
      "Hi, this is Skytech Ghana. Ask a question, or choose a service for an enquiry.",
      token,
    );
    if (!first) return;
    if (pathService) {
      setService(pathService);
      const next = await agentSay(
        `You are on the ${pathService} page. Ask a question, or tell me what problem we should fix.`,
        token,
      );
      if (!next) return;
      setStage("problem");
      return;
    }
    const next = await agentSay("Which service do you need?", token);
    if (!next) return;
    setStage("service");
  };

  const openChat = () => {
    setOpen(true);
    if (!started.current || stage === "done") {
      resetChat();
      window.setTimeout(() => {
        void startChat();
      }, 40);
    }
  };

  const closeChat = () => {
    setOpen(false);
  };

  const afterUser = async (reply: string, next: () => Promise<void>) => {
    push("user", reply);
    setDraft("");
    setError("");
    await next();
  };

  const askProblem = async (chosen: LeadService, token: number) => {
    const ok = await agentSay(`Got it, ${chosen}. What problem should we fix?`, token);
    if (!ok) return;
    setStage("problem");
  };

  const askFix = async (chosenProblem: string, token: number) => {
    const set = SERVICE_PROBLEMS[service ?? pathService ?? "Website + SEO"];
    const match = set.problems.find((item) => item.problem === chosenProblem);
    if (!match) return;
    const lines = match.fixes.map((fix) => `• ${fix}`).join("\n");
    const ok = await agentSay(`Here is the fix we would use.\n\n${lines}`, token);
    if (!ok) return;
    setStage("fix");
  };

  const askBudget = async (token: number) => {
    const ok = await agentSay("Which budget works for this fix?", token);
    if (!ok) return;
    setStage("budget");
  };

  const askTiming = async (token: number) => {
    const ok = await agentSay(
      "How soon do you need the fix? Choose Immediately to start boosting your earnings right away.",
      token,
    );
    if (!ok) return;
    setStage("timing");
  };

  const askName = async (token: number) => {
    const ok = await agentSay("Thanks. What is your name?", token);
    if (!ok) return;
    setStage("name");
  };

  const submitLead = async (chosenIndustry: LeadIndustry, token: number) => {
    if (!service || !selectedProblem || !selectedBudget || !timing) return;
    setSending(true);
    const budgetLabel = formatOfferPrice(selectedBudget);
    const problemNote = `Problem: ${selectedProblem.problem}`;
    const budgetNote = `Budget: ${selectedBudget.name} · ${budgetLabel}`;
    const timingNote = `Timing: ${timing}`;
    const description = [problemNote, budgetNote, timingNote].join("\n\n");
    const message = [
      "Hi Skytech Ghana, I'd like to chat about your services.",
      "",
      `Name: ${name.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Contact: ${fullPhone}`,
      `Company: ${company.trim()}`,
      `Industry: ${chosenIndustry}`,
      `Service: ${service}`,
      problemNote,
      budgetNote,
      timingNote,
    ]
      .filter(Boolean)
      .join("\n");
    const source = window.location.pathname;

    trackGtagLead({
      eventLabel: "lead_submit",
      eventCategory: "contact",
      pagePath: source,
    });

    const leadPayload = {
      name: name.trim(),
      phone: fullPhone,
      email: email.trim(),
      company: company.trim(),
      description,
      industry: chosenIndustry,
      service,
      building: service,
      projectType: selectedBudget.name,
      budget: budgetLabel,
      timeline: timing,
      urgency: timing,
      coupon: "",
      couponLabel: "",
      referral: "",
      packageName: selectedBudget.name,
      packagePrice: budgetLabel,
      source,
      leadSource: "WEBSITE",
      whatsapp: fullPhone,
      message,
    };

    const crmBackendUrl = process.env.NEXT_PUBLIC_CRM_BACKEND_URL?.replace(/\/$/, "");
    const sameOrigin = Boolean(crmBackendUrl) && crmBackendUrl === window.location.origin;
    const crmRequests = [
      fetch("/api/v1/public/landing-page-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadPayload),
      }).catch((error) => console.error("Failed to save lead:", error)),
    ];
    if (crmBackendUrl && !sameOrigin) {
      crmRequests.push(
        fetch(`${crmBackendUrl}/api/v1/public/landing-page-leads`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leadPayload),
        }).catch((error) => console.error("Failed to save lead to CRM:", error)),
      );
    }

    void Promise.allSettled([
      fetch("/api/content/contact-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadPayload),
      }),
      ...crmRequests,
      fetch("/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          recipients: [whatsappNumber],
        }),
      }),
    ]).catch((error) => console.error("Failed to save lead / send SMS:", error));

    claimRef.current = {
      email: email.trim(),
      name: name.trim(),
      message,
      number: whatsappNumber,
    };

    const ok = await agentSay(
      `Thank you, ${name.trim()}. An agent will attend to you shortly.`,
      token,
    );
    setSending(false);
    if (!ok) return;
    setStage("done");
    window.setTimeout(() => {
      if (claimRef.current) openDiscountClaim(claimRef.current);
    }, 1600);
  };

  const pickChoice = async (choice: Choice) => {
    if (typing || sending) return;
    const token = runId.current;

    if (stage === "service") {
      const chosen = choice.id as LeadService;
      setService(chosen);
      setProblem(null);
      setBudgetId(null);
      await afterUser(choice.label, () => askProblem(chosen, token));
      return;
    }

    if (stage === "problem") {
      setProblem(choice.id);
      setBudgetId(null);
      await afterUser(choice.label, () => askFix(choice.id, token));
      return;
    }

    if (stage === "fix") {
      await afterUser(choice.label, () => askBudget(token));
      return;
    }

    if (stage === "budget") {
      setBudgetId(choice.id);
      const offer = budgetList.offers.find((item) => item.id === choice.id);
      const reply = offer ? `${offer.name} · ${formatOfferPrice(offer)}` : choice.label;
      await afterUser(reply, () => askTiming(token));
      return;
    }

    if (stage === "timing") {
      setTiming(choice.id as (typeof FIX_TIMING_OPTIONS)[number]);
      await afterUser(choice.label, () => askName(token));
      return;
    }

    if (stage === "industry") {
      const chosen = choice.id as LeadIndustry;
      setIndustry(chosen);
      await afterUser(choice.label, () => submitLead(chosen, token));
      return;
    }

    if (stage === "email" && choice.id === "skip-email") {
      setEmail("");
      await afterUser("Skip", async () => {
        const ok = await agentSay("Which industry is this for?", token);
        if (ok) setStage("industry");
      });
    }
  };

  const askQuestion = async (question: string) => {
    const token = runId.current;
    push("user", question);
    setDraft("");
    setError("");
    setTyping(true);
    markTalking();
    try {
      const response = await fetch("/api/chat/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: messages
            .filter((item) => item.from === "user")
            .slice(-4)
            .map((item) => item.text),
        }),
      });
      const data = (await response.json()) as {
        answer?: string;
        href?: string | null;
        error?: string;
      };
      if (runId.current !== token) return;
      setTyping(false);
      const answer =
        data.answer ||
        data.error ||
        "I could not find that in our published answers. You can ask another question, or continue the enquiry.";
      const more = data.href ? `\n\nRead more: ${data.href}` : "";
      push("agent", `${answer}${more}`);
      if (collectingDetails) {
        const prompt =
          stage === "name"
            ? "What is your name?"
            : stage === "company"
              ? "What company is this for?"
              : stage === "phone"
                ? "What number can we reach you on?"
                : "What is your email? You can skip this.";
        await agentSay(prompt, token);
      }
    } catch {
      if (runId.current !== token) return;
      setTyping(false);
      push("agent", "I could not check our answers just now. You can ask again, or continue the enquiry.");
    }
  };

  const sendDraft = async () => {
    if (!composerOpen) return;
    const value = draft.trim();
    const token = runId.current;
    if (!value) return;

    if (!collectingDetails || looksLikeQuestion(value)) {
      await askQuestion(value);
      return;
    }

    if (stage === "name") {
      if (!value) {
        setError("Enter your name.");
        return;
      }
      setName(value);
      await afterUser(value, async () => {
        const ok = await agentSay("What company is this for?", token);
        if (ok) setStage("company");
      });
      return;
    }

    if (stage === "company") {
      if (!value) {
        setError("Enter the company name.");
        return;
      }
      setCompany(value);
      await afterUser(value, async () => {
        const ok = await agentSay("What number can we reach you on?", token);
        if (ok) setStage("phone");
      });
      return;
    }

    if (stage === "phone") {
      const digits = value.replace(/[^\d]/g, "");
      if (digits.length < 7) {
        setError("Enter at least 7 digits.");
        return;
      }
      setPhone(digits);
      await afterUser(`${countryCode} ${digits}`, async () => {
        const ok = await agentSay("What is your email? You can skip this.", token);
        if (ok) setStage("email");
      });
      return;
    }

    if (stage === "email") {
      if (!emailOk(value)) {
        setError("Enter a valid email.");
        return;
      }
      setEmail(value);
      await afterUser(value, async () => {
        const ok = await agentSay("Which industry is this for?", token);
        if (ok) setStage("industry");
      });
    }
  };

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close chat"
          onClick={closeChat}
          className="fixed inset-0 z-[58] bg-[#000364]/45 md:hidden"
        />
      ) : null}

      {open ? (
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Skytech Ghana enquiry chat"
          className="fixed z-[60] flex flex-col overflow-hidden rounded-[1.35rem] border border-[#1C4B9A]/15 bg-[#F5F6FB] shadow-[0_22px_60px_rgba(0,3,100,0.22)] inset-x-3 top-[5.15rem] bottom-[max(0.75rem,env(safe-area-inset-bottom))] md:inset-auto md:bottom-5 md:right-5 md:top-auto md:h-[min(36rem,calc(100dvh-6.25rem))] md:w-[24.5rem]"
        >
          <header className="flex items-center gap-3 bg-[#000364] px-4 py-3 text-white">
            <button
              type="button"
              onClick={closeChat}
              onPointerDown={pressIcon}
              onPointerUp={releaseIcon}
              onPointerCancel={releaseIcon}
              onPointerLeave={releaseIcon}
              aria-label="Close chat"
              className="touch-manipulation"
            >
              <ChatbotAvatar
                size={42}
                online
                mood={iconPressed ? "pressed" : typing ? "talking" : iconMood}
              />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Skytech Ghana</p>
              <p className="text-[11px] text-white/70">
                {typing ? "Checking our answers…" : "Ask a question or start an enquiry"}
              </p>
            </div>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div ref={threadRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4">
            {messages.map((message) => {
              const mine = message.from === "user";
              return (
                <div
                  key={message.id}
                  className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}
                >
                  {mine ? null : (
                    <ChatbotAvatar
                      size={28}
                      mood={
                        message.id === messages[messages.length - 1]?.id && iconMood === "reply"
                          ? "reply"
                          : "idle"
                      }
                    />
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                      mine
                        ? "rounded-br-md bg-[#1C4B9A] text-white"
                        : "rounded-bl-md bg-white text-[#000364]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.text}</p>
                    <p className={`mt-1 text-[10px] ${mine ? "text-white/65" : "text-[#000364]/40"}`}>
                      {clock(message.at)}
                    </p>
                  </div>
                </div>
              );
            })}

            {typing ? (
              <div className="flex items-end gap-2">
                <ChatbotAvatar size={28} mood="talking" />
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-3.5 py-3 shadow-sm">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1C4B9A]/70 [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1C4B9A]/70 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1C4B9A]/70" />
                </div>
              </div>
            ) : null}

            {choices.length ? (
              <div className="grid gap-2 pt-1 pl-9">
                {choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => void pickChoice(choice)}
                    className="w-full rounded-2xl border border-[#1C4B9A]/20 bg-white px-3.5 py-2.5 text-left text-[13px] leading-snug text-[#000364] shadow-sm transition hover:border-[#1C4B9A] hover:bg-[#1C4B9A] hover:text-white"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span>{choice.label}</span>
                      {choice.detail ? (
                        <span className="shrink-0 text-[13px] font-semibold">{choice.detail}</span>
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <form
            className="border-t border-[#1C4B9A]/10 bg-white px-3 py-2.5"
            onSubmit={(event) => {
              event.preventDefault();
              void sendDraft();
            }}
          >
            {stage === "phone" ? (
              <label className="mb-2 block">
                <span className="sr-only">Country code</span>
                <select
                  value={countryCode}
                  onChange={(event) => setCountryCode(event.target.value)}
                  className="w-full rounded-xl border border-black/10 bg-[#F5F6FB] px-3 py-2 text-sm text-[#000364] outline-none"
                >
                  {COUNTRY_CODES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <div className="flex items-center gap-2">
              <input
                type={stage === "email" ? "email" : stage === "phone" ? "tel" : "text"}
                value={draft}
                disabled={!composerOpen}
                onChange={(event) => {
                  setDraft(event.target.value);
                  if (error) setError("");
                }}
                placeholder={composerOpen ? placeholder : "Ask a question"}
                className="min-w-0 flex-1 rounded-full border border-black/10 bg-[#F5F6FB] px-4 py-2.5 text-sm text-[#000364] outline-none placeholder:text-[#000364]/35 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!composerOpen || !draft.trim()}
                aria-label="Send message"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#1C4B9A] text-white transition hover:bg-[#163E82] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            {error ? <p className="mt-1.5 px-1 text-xs text-red-600">{error}</p> : null}
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={openChat}
          onPointerDown={pressIcon}
          onPointerUp={releaseIcon}
          onPointerCancel={releaseIcon}
          onPointerLeave={releaseIcon}
          aria-label="Open enquiry chat. Can I take your order? Takes only 5 seconds."
          aria-expanded={false}
          className={`chatbot-fab fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] flex max-w-[calc(100vw-1.5rem)] touch-manipulation flex-col items-end gap-1.5 overflow-visible bg-transparent sm:right-5 sm:flex-row sm:items-end sm:gap-2 ${
            iconPressed ? "chatbot-fab-pressed" : "chatbot-fab-idle"
          }`}
        >
          <span className="chatbot-fab-prompt">
            <span className="chatbot-fab-prompt-title">Can I take your order?</span>
            <span className="chatbot-fab-prompt-note">Takes only 5 seconds.</span>
          </span>
          <ChatbotAvatar size={64} mood={iconPressed ? "pressed" : "idle"} />
        </button>
      )}
    </>
  );
}
