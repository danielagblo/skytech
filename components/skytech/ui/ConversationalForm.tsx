"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type ConversationalStep = {
  id: string;
  question: string;
  hint?: string;
  optional?: boolean;
  valid: boolean;
  body: ReactNode;
  continueLabel?: string;
  /** Choice steps that advance as soon as an option is picked. */
  hideContinue?: boolean;
};

export function ChoiceList<T extends string>({
  options,
  value,
  onChange,
  accent = "slate",
}: {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  accent?: "emerald" | "slate";
}) {
  return (
    <div className="space-y-2.5">
      {options.map((option) => {
        const active = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm leading-snug transition ${
              active
                ? "border-[#1C4B9A] bg-[#1C4B9A] font-medium text-white"
                : "border-black/10 bg-white text-[#000364] hover:border-[#000364]"
            }`}
          >
            <span>{option}</span>
            {active && <span aria-hidden="true">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

export function MultiChoiceList<T extends string>({
  options,
  values,
  onToggle,
}: {
  options: readonly T[];
  values: readonly T[];
  onToggle: (value: T) => void;
}) {
  return (
    <div className="space-y-2.5">
      {options.map((option) => {
        const active = values.includes(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm leading-snug transition ${
              active
                ? "border-[#1C4B9A] bg-[#1C4B9A] font-medium text-white"
                : "border-black/10 bg-white text-[#000364] hover:border-[#000364]"
            }`}
          >
            <span>{option}</span>
            {active && <span aria-hidden="true">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

export function ConversationalForm({
  steps,
  index,
  onIndexChange,
  onSubmit,
  submitting = false,
  submitLabel,
  intro,
  footerNote,
  accent = "emerald",
  textBack = false,
}: {
  steps: ConversationalStep[];
  index: number;
  onIndexChange: (index: number) => void;
  onSubmit: () => void;
  submitting?: boolean;
  submitLabel: string;
  intro?: ReactNode;
  footerNote?: ReactNode;
  accent?: "emerald" | "slate";
  textBack?: boolean;
}) {
  const safeIndex = Math.min(Math.max(index, 0), Math.max(steps.length - 1, 0));
  const step = steps[safeIndex];
  const last = safeIndex >= steps.length - 1;
  const progress = steps.length ? ((safeIndex + 1) / steps.length) * 100 : 0;
  const bodyRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const armedStep = useRef<string | null>(null);
  const [blockedStep, setBlockedStep] = useState<string | null>(null);
  const blocked = Boolean(step && blockedStep === step.id);
  const canContinue = Boolean(step && (step.valid || step.optional));

  useEffect(() => {
    const field = bodyRef.current?.querySelector<HTMLElement>(
      "input:not([type=file]):not([type=hidden]), textarea, select",
    );
    field?.focus();
  }, [step?.id]);

  useGSAP(
    () => {
      if (!stepRef.current) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set(stepRef.current, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        stepRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
      );
    },
    { dependencies: [step?.id] },
  );

  if (!step) return null;

  const goNext = () => {
    if (armedStep.current !== step.id) return;
    if (!canContinue) {
      setBlockedStep(step.id);
      return;
    }
    if (last) onSubmit();
    else onIndexChange(safeIndex + 1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    const target = event.target as HTMLElement;
    if (target.tagName === "TEXTAREA") return;
    armedStep.current = step.id;
    event.preventDefault();
    goNext();
  };

  const primary = "rounded-full bg-[#1C4B9A] shadow-[0_10px_28px_rgba(28,75,154,0.22)] hover:bg-[#163E82]";

  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        goNext();
      }}
      onKeyDown={onKeyDown}
    >
      {intro}
      <div className={intro ? "mt-6" : ""}>
        <div className="mb-2 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-black/45">
          <span>
            Step {safeIndex + 1} of {steps.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-black/10">
          <div className="h-full rounded-full bg-[#1C4B9A] transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div ref={stepRef} className="mt-8 text-left">
        <h3 className="font-display text-2xl font-medium tracking-tight text-[#000364]">
          {step.question}
        </h3>
        {step.hint && (
          <p className="mt-2 text-sm leading-relaxed text-black/55">{step.hint}</p>
        )}
        <div ref={bodyRef} className="mt-4">
          {step.body}
        </div>
        {blocked && !canContinue && (
          <p className="mt-3 text-sm text-red-600">Answer this to continue.</p>
        )}
      </div>

      {(safeIndex > 0 || step.optional || !step.hideContinue) && (
      <div className={`mt-8 flex gap-3 ${step.optional ? "flex-col sm:flex-row sm:items-center" : "items-center"}`}>
        <div className={`flex items-center gap-3 ${step.optional ? "" : "contents"}`}>
          {safeIndex > 0 && (
            <button
              type="button"
              onPointerDown={() => {
                armedStep.current = step.id;
              }}
              onClick={() => onIndexChange(safeIndex - 1)}
              className={
                textBack
                  ? "px-1 py-3 font-medium text-[#000364] transition hover:text-[#1C4B9A]"
                  : "rounded-full border border-black/10 bg-white px-5 py-3 font-medium text-[#000364] transition hover:border-[#000364]"
              }
            >
              Back
            </button>
          )}
          {step.optional && (
            <button
              type="button"
              onClick={() => (last ? onSubmit() : onIndexChange(safeIndex + 1))}
              disabled={submitting}
              className="rounded-full border border-black/10 px-5 py-3 font-medium text-black/50 transition hover:text-[#000364]"
            >
              {last ? "Skip and finish" : "Skip"}
            </button>
          )}
        </div>
        {!step.hideContinue && (
        <button
          type="submit"
          onPointerDown={() => {
            armedStep.current = step.id;
          }}
          disabled={submitting || (!canContinue && blocked)}
          className={`rounded-full py-3.5 font-medium text-white transition disabled:cursor-not-allowed ${
            step.optional ? "w-full sm:flex-1" : "flex-1"
          } ${canContinue && !submitting ? primary : "bg-[#000364]/25"}`}
        >
          {submitting ? "Sending..." : last ? submitLabel : step.continueLabel || "Continue"}
        </button>
        )}
      </div>
      )}
      {footerNote && <div className="mt-4 text-center text-sm text-black/45">{footerNote}</div>}
    </form>
  );
}
