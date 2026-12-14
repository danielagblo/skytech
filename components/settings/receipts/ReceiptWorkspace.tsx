"use client";

import { useState } from "react";
import { format } from "date-fns";
import { AlertCircle, Receipt } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useInvoices } from "@/hooks/useInvoices";
import { formatCurrency } from "@/lib/utils";
import type { Invoice } from "@/types/invoice.types";
import ReceiptPreview, { type ReceiptPreviewData } from "./ReceiptPreview";

export interface ReceiptIssuerSettings {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

function receiptDate(invoice: Invoice) {
  const paidAt = invoice.payments?.[0]?.paidAt;
  const source = paidAt || invoice.issueDate || invoice.issuedAt || invoice.createdAt;
  const date = new Date(source);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, "MMMM d, yyyy");
}

function blankReceipt(issuer: ReceiptIssuerSettings): ReceiptPreviewData {
  return {
    companyName: issuer.name || "Skytech Ghana",
    tagline: "Software's & Technology Systems",
    phone: issuer.phone,
    email: issuer.email,
    address: issuer.address,
    recipientName: "[CLIENT NAME]",
    recipientAddress: "[CLIENT ADDRESS]",
    receiptNo: "[TRANSACTION ID]",
    transactionDate: "[DATE]",
    items: [{ service: "[SERVICE]", description: "[DESCRIPTION]", qty: 1, cost: 0 }],
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal: 0,
    total: 0,
  };
}

function toReceipt(invoice: Invoice, issuer: ReceiptIssuerSettings): ReceiptPreviewData {
  const items = invoice.items.length
    ? invoice.items.map((item) => ({
        service: item.description || "Service",
        description: item.subLines?.filter((line) => line.trim()).join(" "),
        qty: Number(item.quantity || 0),
        cost: Number(item.unitPrice || 0),
      }))
    : [{ service: "Service", qty: 1, cost: invoice.total }];
  return {
    companyName: issuer.name || "Skytech Ghana",
    tagline: "Software's & Technology Systems",
    phone: issuer.phone,
    email: issuer.email,
    address: issuer.address,
    recipientName: invoice.recipientName || invoice.recipientCompany || "Client",
    recipientAddress: [invoice.recipientCompany, invoice.recipientAddress, invoice.recipientEmail]
      .filter(Boolean)
      .join("\n"),
    receiptNo: invoice.invoiceNumber || invoice.id.slice(0, 8),
    transactionDate: receiptDate(invoice),
    items,
    taxRatePercent: Number(invoice.taxRate || 0),
    taxAmount: Number(invoice.taxAmount || 0),
    subtotal: Number(invoice.subtotal || 0),
    total: Number(invoice.total || 0),
  };
}

export function ReceiptWorkspace({ issuer }: { issuer: ReceiptIssuerSettings }) {
  const invoices = useInvoices({ size: 50 });
  const rows = invoices.data?.content ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = rows.find((item) => item.id === selectedId) ?? rows[0];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Receipts"
        description="Open a receipt from an invoice. The layout follows the payment receipt."
      />
      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <section className="surface overflow-hidden">
          {invoices.isLoading ? (
            <div className="space-y-2 p-4">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : invoices.isError ? (
            <EmptyState
              icon={AlertCircle}
              title="Receipts could not be loaded"
              message="Check your connection and access, then try again."
            />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No invoices yet"
              message="Create an invoice first. A receipt is issued from that invoice."
            />
          ) : (
            <div className="divide-y">
              {rows.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full px-4 py-3 text-left transition hover:bg-muted/60 ${
                    selected?.id === item.id ? "bg-primary/10" : ""
                  }`}
                >
                  <span className="block truncate font-semibold">
                    {item.invoiceNumber || `Draft ${item.id.slice(0, 8)}`}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {item.recipientName || "Client"} · {formatCurrency(item.total)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="bg-neutral-100 p-4">
          <ReceiptPreview data={selected ? toReceipt(selected, issuer) : blankReceipt(issuer)} />
        </section>
      </div>
    </div>
  );
}
