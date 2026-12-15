"use client";

import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { FittedPage, PREVIEW_PAGE_HEIGHT, PREVIEW_PAGE_WIDTH } from "@/components/documents/fitted-page";
import { invoiceOfferFromContext } from "@/lib/crm/invoice-offers";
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
  paymentRef?: string;
  invoiceNo?: string | null;
  transactionDate: string;
  items: ReceiptLine[];
  taxRatePercent: number;
  taxAmount: number;
  subtotal: number;
  total: number;
  invoiceTotal?: number | null;
  arrears?: number | null;
}

const ISSUER = {
  companyName: "Skytech Ghana",
  tagline: "Software's & Technology Systems",
  phone: "0538311626",
  email: "Sales@skytechghana.com",
  address: "Spintex Road, Dnor Plaza",
};

export function offerForDeal(deal: Deal, lead?: Lead | null) {
  return invoiceOfferFromContext(
    `${deal.title} ${lead?.service ?? ""} ${lead?.description ?? ""}`,
    deal.contractValue,
  );
}

export function buildPaymentReceipt(input: {
  deal: Deal;
  lead?: Lead | null;
  amount: number;
  receiptNo: string;
  paymentRef?: string;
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
        description: [offer.name, "subLines" in item ? item.subLines?.join(" · ") : ""]
          .filter(Boolean)
          .join(" · "),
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
    receiptNo: input.invoiceNo || input.receiptNo,
    paymentRef: input.paymentRef || input.receiptNo,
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
  const contact = [data.phone, data.address, data.email].filter(Boolean).join("  |  ");
  const rows = data.items.length ? data.items : [{ service: "Service", qty: 1, cost: data.total }];
  return (
    <FittedPage>
      <article
        className="flex flex-col overflow-hidden bg-white text-neutral-900 shadow-sm"
        style={{
          width: PREVIEW_PAGE_WIDTH,
          height: PREVIEW_PAGE_HEIGHT,
          containerType: "inline-size",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: "1.35cqi",
        }}
      >
        <header className="px-[7%] pt-[4.5%]">
          <div className="relative w-fit">
            <img
              src="/skytech-lockup-clear.png"
              alt="Skytech Ghana"
              className="h-[11cqi] w-auto object-contain"
            />
            <p
              className="absolute whitespace-nowrap font-medium leading-none tracking-[0.02em] text-[#04095B]"
              style={{ fontSize: "2.15cqi", left: "31%", top: "82%" }}
            >
              {data.tagline || "Software's & Technology Systems"}
            </p>
          </div>
        </header>
        <div className="mt-[2.2%] flex items-center">
          <div className="h-[3.9cqi] min-w-0 flex-1 bg-[#04095B]" />
          <h1
            className="shrink-0 px-[1.8cqi] font-normal leading-none tracking-[0.06em] text-[#04095B]"
            style={{ fontSize: "5.4cqi" }}
          >
            RECEIPT
          </h1>
          <div className="h-[3.9cqi] w-[9%] shrink-0 bg-[#04095B]" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-[7%] pb-[3.5%] pt-[2.6%]">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="font-bold">Receipt to:</p>
              <p className="mt-[0.6cqi] font-bold">{data.recipientName || "Client"}</p>
              {data.recipientAddress ? (
                <p className="whitespace-pre-line text-neutral-600">{data.recipientAddress}</p>
              ) : null}
            </div>
            <div className="grid shrink-0 grid-cols-[auto_auto] gap-x-[2.4cqi] gap-y-[0.45cqi]">
              <span className="font-bold">Receipt ID</span>
              <span>{data.receiptNo || "—"}</span>
              <span className="font-bold">Payment Ref:</span>
              <span>{data.paymentRef || "—"}</span>
              <span className="font-bold">Date</span>
              <span>{data.transactionDate}</span>
            </div>
          </div>

          <div
            className="mt-[3.2cqi] min-h-[28cqi] overflow-hidden border border-[#04095B]"
            style={{ fontSize: "1.55cqi", borderRadius: "1.1cqi" }}
          >
            <div className="grid grid-cols-[2.6em_minmax(0,1fr)_8.2em_3.4em_8.2em] items-center bg-[#D6DCF2] px-[1.2cqi] py-[1.1cqi] font-bold text-[#04095B]">
              <span>SL.</span>
              <span>Item Description</span>
              <span>Price</span>
              <span>Qty.</span>
              <span className="text-right">Total</span>
            </div>
            {rows.map((item, index) => (
              <div
                key={`${item.service}-${index}`}
                className={`grid grid-cols-[2.6em_minmax(0,1fr)_8.2em_3.4em_8.2em] items-center px-[1.2cqi] py-[1.25cqi] font-medium text-black ${
                  index % 2 === 1 ? "bg-[#E8EBF6]" : "bg-[#F4F6FB]"
                }`}
              >
                <span>{index + 1}</span>
                <span className="pr-2">
                  {item.service || "Service"}
                  {item.description ? (
                    <span className="mt-[0.3cqi] block pl-2 font-normal text-neutral-600">{item.description}</span>
                  ) : null}
                </span>
                <span>{formatCurrency(item.cost)}</span>
                <span>{qtyLabel(item.qty)}</span>
                <span className="text-right">{formatCurrency(item.cost * item.qty)}</span>
              </div>
            ))}
          </div>

          <div className="mt-[1.6cqi] ml-auto w-[38%] min-w-[16em]">
            <div className="flex justify-between py-[0.25cqi]">
              <span>Sub Total:</span>
              <span>{formatCurrency(data.subtotal)}</span>
            </div>
            <div className="flex justify-between py-[0.25cqi]">
              <span>Tax:</span>
              <span>{(data.taxRatePercent ?? 0).toFixed(2)}%</span>
            </div>
            <div className="mt-[0.7cqi] flex justify-between bg-[#04095B] px-[1.2cqi] py-[0.7cqi] font-bold text-white">
              <span>Total:</span>
              <span>{formatCurrency(data.total)}</span>
            </div>
            {(data.arrears ?? 0) >= 1 ? (
              <>
                {data.invoiceTotal != null ? (
                  <div className="flex justify-between py-[0.25cqi]">
                    <span>Invoice total:</span>
                    <span>{formatCurrency(data.invoiceTotal)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between py-[0.25cqi] font-bold">
                  <span>Arrears:</span>
                  <span>{formatCurrency(data.arrears ?? 0)}</span>
                </div>
              </>
            ) : null}
          </div>

          <div className="flex min-h-[16cqi] flex-1 items-center justify-center py-[1.5cqi]">
            <p
              aria-hidden
              className="select-none whitespace-nowrap text-center font-bold leading-none tracking-[0.16em]"
              style={{ fontSize: "10.5cqi", color: "rgba(4, 9, 91, 0.1)" }}
            >
              THANK YOU
            </p>
          </div>

          <div className="flex items-end justify-between gap-[3cqi] pt-[1cqi]">
            <div className="min-w-0 leading-snug" style={{ fontSize: "2.15cqi" }}>
              <p className="font-bold">Payment info:</p>
              <p className="text-neutral-600">
                Merchant No: <span className="font-bold text-black">3182364624</span>
              </p>
              <p className="text-neutral-600">
                Account Name: <span className="font-bold text-black">BRICSKY TECH</span>
              </p>
            </div>
            <img
              src="/assets/daniel-k-agblo-signature.png"
              alt="Daniel K. Agblo, manager signature"
              className="h-[15cqi] w-auto max-w-[46%] shrink-0 translate-y-[0.9cqi] object-contain"
            />
          </div>
          <div className="-mx-[7%] mt-[1.4cqi] h-[0.7cqi] bg-[#04095B]" />
          <p className="mt-[1.2cqi] text-center text-neutral-700">{contact}</p>
        </div>
      </article>
    </FittedPage>
  );
}
