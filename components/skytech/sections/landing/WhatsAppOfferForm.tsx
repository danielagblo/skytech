"use client";

import { useEffect, useRef, useState } from "react";
import { ChoiceList, ConversationalForm, MultiChoiceList, type ConversationalStep } from "@/components/skytech/ui/ConversationalForm";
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

interface WhatsAppOfferFormProps {
  packageName?: string;
  packagePrice?: string;
  onClose?: () => void;
  /** Explicit complete handler (preferred). Falls back to discount claim context. */
  onComplete?: (payload: DiscountClaimPayload) => void;
  whatsappNumber?: string;
  /** Hide the Return button (e.g. embedded on the contact page). */
  showReturn?: boolean;
  /** Override the line under "Well done!" */
  subtitle?: string;
  /** Show the green WhatsApp chat label under the subtitle. */
  showWhatsAppLabel?: boolean;
  /** Heading above the questions. Defaults to the meeting form title. */
  title?: string;
  /** Hide the Skytech Ghana line above the heading. */
  showBrand?: boolean;
  /** How many fields to show on each stage. */
  fieldsPerStep?: 1 | 2;
  /** Contact page: service first, then problem, fix, budget, and contact details together. */
  contactFlow?: boolean;
  /** When set, the contact flow starts on this service and skips the service picker. */
  initialService?: (typeof LEAD_SERVICES)[number];
  /** Published offers used for the contact budget step. */
  menus?: ServiceMenu[];
  /** Kept so existing pages can pass it. The form always asks the same required details. */
  extended?: boolean;
}

const DEFAULT_WHATSAPP = WHATSAPP_NUMBER;

const COUNTRY_CODES = [
  { code: "+233", label: "GH +233", flag: "🇬🇭" },
  { code: "+234", label: "NG +234", flag: "🇳🇬" },
  { code: "+254", label: "KE +254", flag: "🇰🇪" },
  { code: "+1", label: "US +1", flag: "🇺🇸" },
  { code: "+44", label: "UK +44", flag: "🇬🇧" },
  { code: "+27", label: "ZA +27", flag: "🇿🇦" },
  { code: "+91", label: "IN +91", flag: "🇮🇳" },
  { code: "+971", label: "AE +971", flag: "🇦🇪" },
];

const FIX_TIMING_OPTIONS = [
  "Immediately",
  "Very Soon",
  "Within a Month",
  "Let's Talk first",
] as const;

function emailOk(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function emailReady(value: string) {
  return !value.trim() || emailOk(value);
}

function money(amount: number) {
  return `GH₵${amount.toLocaleString("en-GH")}`;
}

function formatOfferPrice(offer: DisplayOffer) {
  if (offer.total == null) return "Priced with the brief";
  return `${money(offer.total)}${offer.period ? ` ${offer.period}` : ""}`;
}

function menuForService(
  service: (typeof LEAD_SERVICES)[number],
  menus: ServiceMenu[],
) {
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

function WhatsAppOfferForm({
  packageName,
  packagePrice,
  onClose,
  onComplete,
  whatsappNumber = DEFAULT_WHATSAPP,
  showReturn = true,
  subtitle = "A few details so we know who to call.",
  showWhatsAppLabel = true,
  title = "Book a meeting",
  showBrand = true,
  fieldsPerStep = 1,
  contactFlow = false,
  initialService,
  menus = SERVICE_MENUS,
}: WhatsAppOfferFormProps) {
  const { openDiscountClaim } = useDiscountClaim();
  const complete = onComplete || openDiscountClaim;
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0].code);
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState<(typeof LEAD_INDUSTRIES)[number] | null>(null);
  const [offering, setOffering] = useState<(typeof LEAD_SERVICES)[number] | null>(
    initialService ?? null,
  );
  const [problems, setProblems] = useState<string[]>([]);
  const [budgetId, setBudgetId] = useState<string | null>(null);
  const [timing, setTiming] = useState<(typeof FIX_TIMING_OPTIONS)[number] | null>(null);
  const [activity, setActivity] = useState("");
  const [sending, setSending] = useState(false);
  const [thankYou, setThankYou] = useState(false);
  const claimPayloadRef = useRef<DiscountClaimPayload | null>(null);

  const phoneDigits = phone.replace(/[^\d]/g, "");
  const phoneOk = phoneDigits.length >= 7;
  const fullPhone = `${countryCode}${phoneDigits}`;
  const serviceProblems = offering ? SERVICE_PROBLEMS[offering] : null;
  const selectedProblems =
    serviceProblems?.problems.filter((item) => problems.includes(item.problem)) ?? [];
  const serviceMenu = offering ? menuForService(offering, menus) : null;
  const budgetList = contactBudgetsFor(offering, problems, menus, serviceMenu);
  const selectedBudget =
    budgetList.offers.find((offer) => offer.id === budgetId) ?? null;
  const budgetLabel = selectedBudget ? formatOfferPrice(selectedBudget) : "";
  const isValid = Boolean(
    name.trim() &&
      emailReady(email) &&
      phoneOk &&
      company.trim() &&
      industry &&
      offering &&
      (!contactFlow || (selectedProblems.length && selectedBudget && timing)),
  );
  const advance = () => setStep((current) => current + 1);

  const fieldClass =
    "w-full min-w-0 rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-base text-[#000364] outline-none transition placeholder:text-black/35 focus:border-[#000364] focus:ring-1 focus:ring-[#000364]/10";

  const nameField = (
    <input
      type="text"
      value={name}
      autoComplete="name"
      onChange={(event) => setName(event.target.value)}
      placeholder="Your name"
      className={fieldClass}
    />
  );
  const emailField = (
    <div>
      <input
        type="email"
        value={email}
        autoComplete="email"
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Optional"
        className={fieldClass}
      />
      {email.trim() && !emailOk(email) && (
        <p className="mt-2 text-sm text-red-600">Enter a valid email.</p>
      )}
    </div>
  );
  const phoneField = (
    <div>
      <div className="flex min-w-0 overflow-hidden rounded-2xl border border-black/10 bg-white focus-within:border-[#000364]">
        <label className="sr-only" htmlFor="wa-country-code">
          Country code
        </label>
        <select
          id="wa-country-code"
          value={countryCode}
          onChange={(event) => setCountryCode(event.target.value)}
          className="max-w-[8.5rem] shrink-0 border-0 border-r border-black/10 bg-transparent px-2 py-3.5 text-sm text-[#000364] outline-none"
        >
          {COUNTRY_CODES.map((country) => (
            <option key={country.code} value={country.code}>
              {country.flag} {country.label}
            </option>
          ))}
        </select>
        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          autoComplete="tel-national"
          onChange={(event) => setPhone(event.target.value.replace(/[^\d\s-]/g, ""))}
          placeholder="Phone number"
          className="min-w-0 flex-1 border-0 bg-transparent px-4 py-3.5 text-base text-slate-800 outline-none placeholder:text-slate-400"
        />
      </div>
      {phone.trim() && !phoneOk && (
        <p className="mt-2 text-sm text-red-600">Enter at least 7 digits.</p>
      )}
    </div>
  );
  const companyField = (
    <input
      type="text"
      value={company}
      autoComplete="organization"
      onChange={(event) => setCompany(event.target.value)}
      placeholder="Company name"
      className={fieldClass}
    />
  );
  const offeringField = (
    <ChoiceList
      accent="emerald"
      options={LEAD_SERVICES}
      value={offering}
      onChange={(value) => {
        setOffering(value);
        setProblems([]);
        setBudgetId(null);
        if (fieldsPerStep === 1 || contactFlow) advance();
      }}
    />
  );
  const industryField = (
    <ChoiceList
      accent="emerald"
      options={LEAD_INDUSTRIES}
      value={industry}
      onChange={(value) => {
        setIndustry(value);
        if (!contactFlow && fieldsPerStep === 1) advance();
      }}
    />
  );
  const activityField = (
    <textarea
      value={activity}
      rows={4}
      onChange={(event) => setActivity(event.target.value)}
      placeholder="Tell us what you have in mind…"
      className={`${fieldClass} min-h-28 resize-y`}
    />
  );
  const timingField = (
    <ChoiceList
      accent="emerald"
      options={FIX_TIMING_OPTIONS}
      value={timing}
      onChange={(value) => {
        setTiming(value);
        advance();
      }}
    />
  );
  const detailsField = (
    <div className="space-y-4">
      <label className="block min-w-0">
        <span className="mb-2 block text-sm font-medium text-[#000364]">Full name</span>
        {nameField}
      </label>
      <label className="block min-w-0">
        <span className="mb-2 block text-sm font-medium text-[#000364]">Company name</span>
        {companyField}
      </label>
      <label className="block min-w-0">
        <span className="mb-2 block text-sm font-medium text-[#000364]">Contact</span>
        {phoneField}
      </label>
      <label className="block min-w-0">
        <span className="mb-2 block text-sm font-medium text-[#000364]">Email (optional)</span>
        {emailField}
      </label>
    </div>
  );

  const singleSteps: ConversationalStep[] = [
    {
      id: "name",
      question: "What is your name?",
      valid: Boolean(name.trim()),
      body: nameField,
    },
    {
      id: "email",
      question: "What is your email?",
      hint: "Optional. Leave it blank if you prefer.",
      valid: emailReady(email),
      body: emailField,
    },
    {
      id: "contact",
      question: "What number can we reach you on?",
      hint: "Include your WhatsApp number.",
      valid: phoneOk,
      body: phoneField,
    },
    {
      id: "offering",
      question: "What do you want?",
      valid: Boolean(offering),
      body: offeringField,
    },
    {
      id: "company",
      question: "What company is this for?",
      valid: Boolean(company.trim()),
      body: companyField,
    },
    {
      id: "industry",
      question: "Which industry is this for?",
      valid: Boolean(industry),
      body: industryField,
    },
    {
      id: "activity",
      question: "Anything else you'd like us to know?",
      hint: "This part is optional. Share a few words, or skip it and finish.",
      optional: true,
      valid: true,
      body: activityField,
    },
  ];

  const contactSteps: ConversationalStep[] = [
    {
      id: "offering",
      question: "Service required",
      hint: "Select the service you need.",
      valid: Boolean(offering),
      hideContinue: true,
      body: offeringField,
    },
    {
      id: "problem",
      question: "Your Problem?",
      hint: serviceProblems
        ? `${serviceProblems.title}. Select every problem you want fixed.`
        : "Select every problem you want fixed.",
      valid: selectedProblems.length > 0,
      body: serviceProblems ? (
        <MultiChoiceList
          options={serviceProblems.problems.map((item) => item.problem)}
          values={problems}
          onToggle={(value) => {
            setProblems((current) =>
              current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value],
            );
            setBudgetId(null);
          }}
        />
      ) : null,
    },
    {
      id: "fix",
      question: "Our fix?",
      hint:
        selectedProblems.length > 1
          ? "The fixes for the problems you selected."
          : selectedProblems[0]?.problem,
      valid: selectedProblems.length > 0,
      continueLabel: "Confirm budget",
      body: selectedProblems.length ? (
        <div className="space-y-5">
          {selectedProblems.map((item) => (
            <div key={item.slug}>
              {selectedProblems.length > 1 ? (
                <p className="mb-2 text-sm font-medium text-[#000364]">{item.problem}</p>
              ) : null}
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#000364]">
                {item.fixes.map((fix) => (
                  <li key={fix} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1C4B9A]" aria-hidden />
                    <span>{fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null,
    },
    {
      id: "budget",
      question: "Budget",
      hint: budgetList.hint,
      valid: Boolean(selectedBudget),
      hideContinue: true,
      body: budgetList.offers.length ? (
        <div className="space-y-2.5">
          {budgetList.offers.map((offer) => {
            const active = budgetId === offer.id;
            return (
              <button
                key={offer.id}
                type="button"
                onClick={() => {
                  setBudgetId(offer.id);
                  advance();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${
                  active
                    ? "border-[#1C4B9A] bg-[#1C4B9A] text-white"
                    : "border-black/10 bg-white text-[#000364] hover:border-[#000364]"
                }`}
              >
                <span className="text-sm font-medium">{offer.name}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={`text-xl font-medium tracking-tight ${active ? "text-white" : "text-[#000364]"}`}>
                    {formatOfferPrice(offer)}
                  </span>
                  {active ? <span aria-hidden="true">✓</span> : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null,
    },
    {
      id: "timing",
      question: "How soon do you need the fix?",
      hint: "Choose Immediately to start Boosting your earnings right away.",
      valid: Boolean(timing),
      hideContinue: true,
      body: timingField,
    },
    {
      id: "details",
      question: "Your details",
      hint: "Share your name, company, and contact. Email is optional.",
      valid: Boolean(name.trim()) && Boolean(company.trim()) && phoneOk && emailReady(email),
      body: detailsField,
    },
    {
      id: "industry",
      question: "Industry",
      hint: "Select the industry this work is for.",
      valid: Boolean(industry),
      hideContinue: true,
      body: (
        <ChoiceList
          accent="emerald"
          options={LEAD_INDUSTRIES}
          value={industry}
          onChange={(value) => {
            setIndustry(value);
            void handleSubmit(value);
          }}
        />
      ),
    },
  ];

  const steps = contactFlow
    ? initialService
      ? contactSteps.filter((step) => step.id !== "offering")
      : contactSteps
    : singleSteps;

  async function handleSubmit(industryOverride?: (typeof LEAD_INDUSTRIES)[number]) {
    const chosenIndustry = industryOverride ?? industry;
    const ready = Boolean(
      name.trim() &&
        emailReady(email) &&
        phoneOk &&
        company.trim() &&
        chosenIndustry &&
        offering &&
        (!contactFlow || (selectedProblems.length && selectedBudget && timing)),
    );
    if (!ready || sending) return;
    setSending(true);

    const interestLine = packageName
      ? `Hi Skytech Ghana, I'd like to select the *${packageName}${packagePrice ? ` (${packagePrice})` : ""}*.\n`
      : `Hi Skytech Ghana, I'd like to chat about your services.\n`;

    const problemNote = selectedProblems.length
      ? selectedProblems.length === 1
        ? `Problem: ${selectedProblems[0].problem}`
        : `Problems:\n${selectedProblems.map((item) => `- ${item.problem}`).join("\n")}`
      : "";
    const budgetNote = selectedBudget
      ? `Budget: ${selectedBudget.name} · ${budgetLabel}`
      : "";
    const timingNote = timing ? `Timing: ${timing}` : "";
    const description = [activity.trim(), problemNote, budgetNote, timingNote].filter(Boolean).join("\n\n");

    const message = [
      interestLine,
      ``,
      `Name: ${name.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Contact: ${fullPhone}`,
      `Company: ${company.trim()}`,
      `Industry: ${chosenIndustry}`,
      `Service: ${offering}`,
      problemNote || null,
      budgetNote || null,
      timingNote || null,
      activity.trim() ? `Activity: ${activity.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const source = typeof window !== "undefined" ? window.location.pathname : "/forms";

    trackGtagLead({
      eventLabel: source === "/forms" ? "forms_lead_submit" : "lead_submit",
      eventCategory: "contact",
      pagePath: source,
    });

    const leadPayload = {
      name: name.trim(),
      phone: fullPhone,
      email: email.trim(),
      company: company.trim(),
      description,
      industry: chosenIndustry || "",
      service: offering || "",
      building: offering || "",
      projectType: packageName || selectedBudget?.name || "",
      budget: packagePrice || budgetLabel,
      timeline: timing || "",
      urgency: timing || "",
      coupon: "",
      couponLabel: "",
      referral: "",
      packageName: packageName || selectedBudget?.name || "",
      packagePrice: packagePrice || budgetLabel,
      source,
      leadSource: "WEBSITE",
      whatsapp: fullPhone,
      message,
    };

    const crmBackendUrl = process.env.NEXT_PUBLIC_CRM_BACKEND_URL?.replace(/\/$/, "");
    const sameOrigin =
      typeof window !== "undefined" &&
      Boolean(crmBackendUrl) &&
      crmBackendUrl === window.location.origin;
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

    // Fire-and-forget lead saves — do not block the discount popup on slow/hanging APIs.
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

    const claimPayload = {
      email: email.trim(),
      name: name.trim(),
      message,
      number: whatsappNumber,
    };

    setSending(false);
    if (contactFlow) {
      claimPayloadRef.current = claimPayload;
      setThankYou(true);
      return;
    }
    // Close the sheet first, then open the discount claim so the two overlays don't fight.
    onClose?.();
    window.setTimeout(() => {
      complete(claimPayload);
    }, 320);
  };

  useEffect(() => {
    if (!thankYou) return;
    const timer = window.setTimeout(() => {
      if (claimPayloadRef.current) complete(claimPayloadRef.current);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [thankYou, complete]);

  if (thankYou) {
    return (
      <div className="flex min-h-[24rem] flex-1 flex-col items-center justify-center py-8 text-center">
        <h2 className="font-display text-3xl font-medium tracking-tight text-[#000364] md:text-4xl">
          Thank you
        </h2>
        <p className="mt-3 max-w-md text-base leading-relaxed text-black/55 md:text-lg">
          An Agent will attend to you shortly.
        </p>
      </div>
    );
  }

  return (
    <ConversationalForm
      steps={steps}
      index={step}
      onIndexChange={setStep}
      onSubmit={() => void handleSubmit()}
      submitting={sending}
      submitLabel="Submit"
      textBack={contactFlow}
      intro={
        contactFlow && !showBrand && !title && !subtitle && !packageName && !showWhatsAppLabel ? null : (
        <div className="pr-8 text-center md:pr-10">
          {showBrand ? (
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/45">Skytech Ghana</p>
          ) : null}
          <h2 className={`${showBrand ? "mt-2" : ""} font-display text-[1.75rem] font-medium leading-tight tracking-tight text-[#000364] md:text-[2rem]`}>
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-2 text-sm leading-relaxed text-black/55 md:text-[15px]">{subtitle}</p>
          ) : null}
          {packageName ? (
            <p className="mt-3 inline-flex rounded-full bg-[#1C4B9A] px-3 py-1 text-sm font-medium text-white">
              {packageName}
              {packagePrice ? ` · ${packagePrice}` : ""}
            </p>
          ) : null}
          {showWhatsAppLabel ? (
            <p className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium text-[#000364]">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[#000364]" aria-hidden>
                <path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.5A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-3 .9.9-2.9-.2-.3A8 8 0 1112 20zm4.4-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.2.2-.4.1-.2 0-.3 0-.4-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 4 3.4.6.2 1 .4 1.3.5.6.2 1.1.1 1.5.1.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1 0-.1-.2-.2-.4-.3z" />
              </svg>
              Continues on WhatsApp
            </p>
          ) : null}
        </div>
        )
      }
      footerNote={
        showReturn && onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-black/50 transition hover:text-[#000364]"
          >
            Close
          </button>
        ) : null
      }
    />
  );
}

export default WhatsAppOfferForm;
