"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Receipt } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import ReceiptPreview, { type ReceiptPreviewData } from "./ReceiptPreview";

export interface ReceiptIssuerSettings {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface PaymentReceiptRecord {
  id: string;
  invoiceNumber: string | null;
  transactionId: string;
  amount: number;
  recipientName: string;
  recipientAddress: string | null;
  items: Array<{ service: string; description?: string; qty: number; cost: number }>;
  paidAt: string;
}

function receiptDate(value: string) {
  const date = new Date(value);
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
    receiptNo: "[RECEIPT ID]",
    paymentRef: "[PAYMENT REF]",
    transactionDate: "[DATE]",
    items: [{ service: "[SERVICE]", description: "[DESCRIPTION]", qty: 1, cost: 0 }],
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal: 0,
    total: 0,
  };
}

function toReceipt(
  receipt: PaymentReceiptRecord,
  issuer: ReceiptIssuerSettings,
): ReceiptPreviewData {
  const items = receipt.items.length
    ? receipt.items
    : [{ service: "Payment", qty: 1, cost: receipt.amount }];
  const subtotal = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
  return {
    companyName: issuer.name || "Skytech Ghana",
    tagline: "Software's & Technology Systems",
    phone: issuer.phone,
    email: issuer.email,
    address: issuer.address,
    recipientName: receipt.recipientName || "Client",
    recipientAddress: receipt.recipientAddress || "",
    receiptNo: receipt.invoiceNumber || "—",
    paymentRef: receipt.transactionId || "—",
    invoiceNo: receipt.invoiceNumber,
    transactionDate: receiptDate(receipt.paidAt),
    items,
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal,
    total: subtotal,
  };
}

function groupByClient(rows: PaymentReceiptRecord[]) {
  const clients = new Map<
    string,
    { client: string; invoices: Map<string, PaymentReceiptRecord[]> }
  >();
  for (const row of rows) {
    const client = row.recipientName?.trim() || "Client";
    const key = client.toLowerCase();
    const invoiceNumber = row.invoiceNumber?.trim() || "—";
    const bucket = clients.get(key) ?? { client, invoices: new Map() };
    const receipts = bucket.invoices.get(invoiceNumber) ?? [];
    receipts.push(row);
    bucket.invoices.set(invoiceNumber, receipts);
    clients.set(key, bucket);
  }
  return [...clients.values()].map((bucket) => ({
    client: bucket.client,
    invoices: [...bucket.invoices.entries()].map(([invoiceNumber, receipts]) => ({
      invoiceNumber,
      receipts,
    })),
  }));
}

export function ReceiptWorkspace({ issuer }: { issuer: ReceiptIssuerSettings }) {
  const receipts = useQuery({
    queryKey: ["receipts"],
    queryFn: async () => {
      const response = await api.get<ApiResponse<{ content: PaymentReceiptRecord[] }>>("/receipts");
      return response.data.data.content ?? [];
    },
  });
  const rows = receipts.data ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = rows.find((item) => item.id === selectedId) ?? rows[0];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Receipts"
        description="Each client’s invoice and receipts are kept together."
      />
      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <section className="surface overflow-hidden">
          {receipts.isLoading ? (
            <div className="space-y-2 p-4">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : receipts.isError ? (
            <EmptyState
              icon={AlertCircle}
              title="Receipts could not be loaded"
              message="Check your connection and access, then try again."
            />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No payment receipts yet"
              message="Record a payment on the pipeline. The receipt is saved once that payment is made."
            />
          ) : (
            <div>
              {groupByClient(rows).map((group) => (
                <section key={group.client} className="border-b last:border-b-0">
                  <h2 className="bg-muted/70 px-4 py-2 text-sm font-semibold">{group.client}</h2>
                  {group.invoices.map((invoice) => (
                    <div key={`${group.client}-${invoice.invoiceNumber}`}>
                      <p className="px-4 pt-3 text-xs font-semibold tracking-wide text-[#04095B]">
                        Invoice {invoice.invoiceNumber}
                      </p>
                      {invoice.receipts.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className={`w-full px-4 py-3 text-left transition hover:bg-muted/60 ${
                            selected?.id === item.id ? "bg-primary/10" : ""
                          }`}
                        >
                          <span className="block truncate font-semibold">
                            Payment Ref {item.transactionId || "—"}
                          </span>
                          <span className="mt-1 block truncate text-xs text-muted-foreground">
                            Receipt ID {item.invoiceNumber || "—"} · {formatCurrency(item.amount)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </section>
              ))}
            </div>
          )}
        </section>
        <section className="overflow-x-auto bg-neutral-100 p-4">
          <ReceiptPreview data={selected ? toReceipt(selected, issuer) : blankReceipt(issuer)} />
        </section>
      </div>
    </div>
  );
}
