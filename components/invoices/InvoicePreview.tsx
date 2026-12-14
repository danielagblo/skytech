"use client";

/**
 * On-screen invoice laid over the Skytech Ghana letterhead.
 * The PDF download stamps the same fields onto that letterhead file.
 */

import { formatCurrency } from "@/lib/utils";
import { INVOICE_PAGE } from "@/lib/crm/invoice-template";

export interface InvoiceLineItem {
  description: string;
  rate: number;
  qty: number;
  subLines?: string[];
}

export interface InvoiceData {
  issuerName: string;
  issuerTagline?: string;
  issuerEmail?: string;
  issuerPhone?: string;
  issuerAddress?: string;
  issuerTaxId?: string;
  paymentInstructions?: string;
  clientName: string;
  clientCompany: string;
  clientAddress: string;
  invoiceNo: string;
  date: string;
  dueDate: string;
  items: InvoiceLineItem[];
  taxRatePercent: number;
  discountAmount?: number;
  currencySymbol?: string;
  amountPaid?: number;
  notes?: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  signatureName?: string;
  signatureUrl?: string;
  logoUrl?: string;
}

export const defaultInvoice: InvoiceData = {
  issuerName: "Skytech Ghana",
  issuerEmail: "Sales@skytechghana.com",
  issuerPhone: "0538311626",
  issuerAddress: "Spintex Road, Dnor Plaza",
  clientName: "[CLIENT NAME]",
  clientCompany: "[CLIENT COMPANY]",
  clientAddress: "[CLIENT ADDRESS]",
  invoiceNo: "[INVOICE NO.]",
  date: "[DATE]",
  dueDate: "[DUE DATE]",
  items: [{ description: "[LINE ITEM DESCRIPTION]", rate: 0, qty: 1 }],
  taxRatePercent: 0,
  amountPaid: 0,
  bankName: "Merchant",
  accountName: "BRICSKY TECH",
  accountNumber: "3182364624",
  signatureName: "Daniel K. Agblo",
};

function qtyLabel(qty: number) {
  if (Number.isInteger(qty)) return String(qty);
  return String(Math.round(qty * 100) / 100);
}

export default function InvoicePreview({
  data = defaultInvoice,
}: {
  data?: InvoiceData;
}) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const subtotal = items.reduce((sum, item) => sum + item.rate * item.qty, 0);
  const tax = subtotal * ((data.taxRatePercent ?? 0) / 100);
  const discount = data.discountAmount ?? 0;
  const total = Math.max(subtotal + tax - discount, 0);
  const paid = data.amountPaid ?? 0;
  const rows = items.length
    ? items
    : [{ description: "No line items yet", rate: 0, qty: 0 }];

  const paymentLines = data.paymentInstructions?.trim()
    ? data.paymentInstructions.trim().split("\n")
    : [
        data.bankName ? `Merchant No: ${data.accountNumber}` : "",
        data.accountName ? `Account Name: ${data.accountName}` : "",
      ].filter(Boolean);

  return (
    <div className="flex justify-center bg-neutral-100 p-3 md:p-5">
      <article
        className="flex w-full flex-col bg-white text-neutral-900 shadow-sm"
        style={{
          maxWidth: 720,
          aspectRatio: `${INVOICE_PAGE.width} / ${INVOICE_PAGE.height}`,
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
              Software's & Technology Systems
            </p>
          </div>
        </header>
        <div className="mt-[2.2%] flex items-center">
          <div className="h-[3.9cqi] min-w-0 flex-1 bg-[#04095B]" />
          <h1
            className="shrink-0 px-[1.8cqi] font-normal leading-none tracking-[0.06em] text-[#04095B]"
            style={{ fontSize: "5.4cqi" }}
          >
            INVOICE
          </h1>
          <div className="h-[3.9cqi] w-[9%] shrink-0 bg-[#04095B]" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[7%] pb-[3.5%] pt-[2.6%]">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="font-bold">Invoice to:</p>
              <p className="mt-[0.6cqi] font-bold">{data.clientName || "Client"}</p>
              {data.clientCompany ? <p className="text-neutral-600">{data.clientCompany}</p> : null}
              {data.clientAddress ? (
                <p className="whitespace-pre-line text-neutral-600">{data.clientAddress}</p>
              ) : null}
            </div>
            <div className="grid shrink-0 grid-cols-[auto_auto] gap-x-[2.4cqi] gap-y-[0.45cqi]">
              <span className="font-bold">Invoice#</span>
              <span>{data.invoiceNo}</span>
              <span className="font-bold">Date</span>
              <span>{data.date}</span>
              <span className="font-bold">Due Date</span>
              <span>{data.dueDate}</span>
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
                key={index}
                className={`grid grid-cols-[2.6em_minmax(0,1fr)_8.2em_3.4em_8.2em] items-center px-[1.2cqi] py-[1.25cqi] font-medium text-black ${
                  index % 2 === 1 ? "bg-[#E8EBF6]" : "bg-[#F4F6FB]"
                }`}
              >
                <span>{index + 1}</span>
                <span className="pr-2 text-black">
                  {item.description || "Line item"}
                  {item.subLines?.filter((line) => line.trim()).map((line, subIndex) => (
                    <span key={subIndex} className="mt-[0.3cqi] block pl-2 font-normal text-neutral-600">
                      - {line}
                    </span>
                  ))}
                </span>
                <span className="text-black">{formatCurrency(item.rate)}</span>
                <span className="text-black">{qtyLabel(item.qty)}</span>
                <span className="text-right text-black">{formatCurrency(item.rate * item.qty)}</span>
              </div>
            ))}
          </div>

          <div className="mt-[1.6cqi] ml-auto w-[38%] min-w-[16em]">
            <div className="flex justify-between py-[0.25cqi]">
              <span>Sub Total:</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between py-[0.25cqi]">
                <span>Discount:</span>
                <span>- {formatCurrency(discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between py-[0.25cqi]">
              <span>Tax:</span>
              <span>{(data.taxRatePercent ?? 0).toFixed(2)}%</span>
            </div>
            {paid > 0 ? (
              <>
                <div className="flex justify-between py-[0.25cqi]">
                  <span>Amount Paid:</span>
                  <span>{formatCurrency(paid)}</span>
                </div>
                <div className="flex justify-between py-[0.25cqi] font-bold">
                  <span>Balance Due:</span>
                  <span>{formatCurrency(Math.max(total - paid, 0))}</span>
                </div>
              </>
            ) : null}
            <div className="mt-[0.7cqi] flex justify-between bg-[#04095B] px-[1.2cqi] py-[0.7cqi] font-bold text-white">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <p className="mt-[0.6cqi] text-right font-bold">Pay 50% upfront.</p>
          </div>

          <div className="mt-auto pt-[3cqi]">
            {data.notes?.trim() ? (
              <div className="mb-[1.6cqi]">
                <p className="font-bold">Terms & Conditions</p>
                <p className="mt-[0.4cqi] whitespace-pre-line text-neutral-500">{data.notes}</p>
              </div>
            ) : null}
            {paymentLines.length > 0 ? (
              <>
                <p className="font-bold">Payment info:</p>
                {paymentLines.map((line) => {
                  const split = line.indexOf(":");
                  const label = split === -1 ? line : line.slice(0, split + 1);
                  const value = split === -1 ? "" : line.slice(split + 1);
                  return (
                    <p key={line} className="text-neutral-600">
                      {label}
                      {value ? <span className="font-bold text-black">{value}</span> : null}
                    </p>
                  );
                })}
              </>
            ) : null}
            <p
              className="mt-[1.4cqi] leading-none text-neutral-500/75"
              style={{ fontFamily: '"Great Vibes", cursive', fontSize: "3.4cqi" }}
            >
              Thank you for doing business with us
            </p>
          </div>

          <div className="-mx-[7%] mt-[2.4cqi] flex items-end gap-[1.4cqi]">
            <div className="mb-[0.35cqi] h-[0.7cqi] min-w-0 flex-1 bg-[#04095B]" />
            <div className="shrink-0 text-center">
              {data.signatureUrl ? (
                <img src={data.signatureUrl} alt="" className="mx-auto mb-[0.3cqi] h-[4cqi] w-auto object-contain" />
              ) : null}
              {data.signatureName ? <p className="font-bold leading-none">{data.signatureName}</p> : null}
              <p className="mt-[0.35cqi] text-neutral-600">Authorised Sign</p>
            </div>
            <div className="mb-[0.35cqi] h-[0.7cqi] w-[8%] shrink-0 bg-[#04095B]" />
          </div>
          <p className="mt-[1.2cqi] text-center text-neutral-700">
            {[data.issuerPhone, data.issuerAddress, data.issuerEmail].filter(Boolean).join("  |  ")}
          </p>
        </div>
      </article>
    </div>
  );
}
