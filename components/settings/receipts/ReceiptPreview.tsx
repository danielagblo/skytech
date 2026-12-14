"use client";

import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import {
  websiteOfferFromText,
  websiteOfferFromValue,
} from "@/lib/crm/website-offers";
import type { Deal } from "@/types/deal.types";
import type { Lead } from "@/types/lead.types";

export interface ReceiptLine {
  service: string;
  description?: string;
  qty: number;
  cost: number;
}

export interface ReceiptPreviewData {
  companyName: string;
  tagline?: string;
  phone?: string;
  email?: string;
  address?: string;
  recipientName: string;
  recipientAddress?: string;
  receiptNo: string;
  invoiceNo?: string | null;
  transactionDate: string;
  items: ReceiptLine[];
  taxRatePercent: number;
  taxAmount: number;
  subtotal: number;
  total: number;
}

const ISSUER = {
  companyName: "Skytech Ghana",
  tagline: "Software's & Technology Systems",
  phone: "0538311626",
  email: "Sales@skytechghana.com",
  address: "Spintex Road, Dnor Plaza",
};

export function offerForDeal(deal: Deal, lead?: Lead | null) {
  return (
    websiteOfferFromText(
      `${deal.title} ${lead?.service ?? ""} ${lead?.description ?? ""}`,
    ) ?? websiteOfferFromValue(deal.contractValue)
  );
}

export function buildPaymentReceipt(input: {
  deal: Deal;
  lead?: Lead | null;
  amount: number;
  receiptNo: string;
  invoiceNo?: string | null;
  paidAt: Date | string;
  paymentLabel: string;
}): ReceiptPreviewData {
  const offer = offerForDeal(input.deal, input.lead);
  const paid = Number(input.amount) || 0;
  const fullOffer = offer != null && Math.abs(offer.total - paid) < 1;
  const items = fullOffer
    ? offer.items.map((item) => ({
        service: item.description,
        description: offer.name,
        qty: 1,
        cost: item.unitPrice,
      }))
    : [
        {
          service: offer?.name ?? input.deal.title,
          description: offer
            ? `${input.paymentLabel}. ${offer.items.map((item) => item.description).join(", ")}`
            : input.paymentLabel,
          qty: 1,
          cost: paid,
        },
      ];
  const subtotal = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
  const name = [input.lead?.firstName, input.lead?.lastName].filter(Boolean).join(" ");
  const when = new Date(input.paidAt);
  return {
    ...ISSUER,
    recipientName: name || input.lead?.companyName || input.deal.title,
    recipientAddress: [input.lead?.companyName, input.lead?.address, input.lead?.email]
      .filter(Boolean)
      .join("\n"),
    receiptNo: input.receiptNo,
    invoiceNo: input.invoiceNo || null,
    transactionDate: Number.isNaN(when.getTime()) ? "—" : format(when, "MMMM d, yyyy"),
    items,
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal,
    total: subtotal,
  };
}

function qtyLabel(qty: number) {
  if (Number.isInteger(qty)) return String(qty);
  return String(Math.round(qty * 100) / 100);
}

export default function ReceiptPreview({ data }: { data: ReceiptPreviewData }) {
  const contact = [data.phone, data.email].filter(Boolean).join("  |  ");
  return (
    <article className="mx-auto w-full max-w-[760px] bg-white px-8 py-8 text-[13px] text-neutral-800 shadow-sm">
      <img
        src="/skytech-lockup-clear.png"
        alt="Skytech Ghana"
        className="h-14 w-auto object-contain"
      />
      {data.tagline ? (
        <p className="mt-1 text-xs font-medium text-[#04095B]">{data.tagline}</p>
      ) : null}
      {data.address ? <p className="mt-3 text-neutral-500">{data.address}</p> : null}
      {contact ? <p className="text-neutral-500">{contact}</p> : null}

      <div className="mt-8 flex items-start justify-between gap-8">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-neutral-500">RECIPIENT:</p>
          <p className="mt-2 text-lg font-bold text-[#04095B]">{data.recipientName || "Client"}</p>
          {data.recipientAddress ? (
            <p className="mt-1 whitespace-pre-line text-neutral-600">{data.recipientAddress}</p>
          ) : null}
        </div>
        <div className="w-[280px] shrink-0">
          <p className="bg-[#04095B] px-4 py-2.5 text-lg font-bold text-white">
            Transaction ID {data.receiptNo}
          </p>
          <p className="bg-neutral-100 px-4 py-2 text-neutral-600">
            Transaction Date: {data.transactionDate}
          </p>
          {data.invoiceNo ? (
            <p className="px-4 py-1 text-sm font-semibold text-[#04095B]">
              Invoice ID {data.invoiceNo}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-8">
        <div className="grid grid-cols-[1.3fr_1.4fr_0.5fr_0.7fr_0.8fr] bg-[#04095B] px-3 py-2.5 text-xs font-bold tracking-wide text-white">
          <span>PRODUCT / SERVICE</span>
          <span>DESCRIPTION</span>
          <span className="text-right">QTY.</span>
          <span className="text-right">COST</span>
          <span className="text-right">TOTAL</span>
        </div>
        {data.items.map((item, index) => (
          <div
            key={`${item.service}-${index}`}
            className="grid grid-cols-[1.3fr_1.4fr_0.5fr_0.7fr_0.8fr] border-b border-neutral-200 px-3 py-3"
          >
            <span className="pr-3">{item.service}</span>
            <span className="pr-3 text-neutral-600">{item.description}</span>
            <span className="text-right">{qtyLabel(item.qty)}</span>
            <span className="text-right">{formatCurrency(item.cost)}</span>
            <span className="text-right">{formatCurrency(item.cost * item.qty)}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-[1fr_280px] items-start gap-8">
        <p className="text-neutral-500">Thank you for doing business with us</p>
        <div>
          <p className="text-lg font-bold text-neutral-900">Receipt for Payment</p>
          <div className="mt-3 flex justify-between border-b border-neutral-200 py-2">
            <span>Subtotal</span>
            <span>{formatCurrency(data.subtotal)}</span>
          </div>
          <div className="flex justify-between border-b border-neutral-200 py-2">
            <span>Tax ({data.taxRatePercent}%)</span>
            <span>{formatCurrency(data.taxAmount)}</span>
          </div>
          <div className="flex justify-between py-2 font-bold">
            <span>Total</span>
            <span>{formatCurrency(data.total)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
