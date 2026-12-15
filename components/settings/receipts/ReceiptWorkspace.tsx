"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Download, Receipt } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import ReceiptPreview, { type ReceiptPreviewData } from "./ReceiptPreview";
import { downloadReceiptPDF, openReceiptPdf } from "./receipt-pdf";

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
  const clients: Array<{
    client: string;
    invoices: Array<{ invoiceNumber: string; receipts: PaymentReceiptRecord[] }>;
  }> = [];
  for (const row of rows) {
    const client = row.recipientName?.trim() || "Client";
    let group = clients.find((item) => item.client.toLowerCase() === client.toLowerCase());
    if (!group) {
      group = { client, invoices: [] };
      clients.push(group);
    }
    const invoiceNumber = row.invoiceNumber?.trim() || "—";
    let invoice = group.invoices.find((item) => item.invoiceNumber === invoiceNumber);
    if (!invoice) {
      invoice = { invoiceNumber, receipts: [] };
      group.invoices.push(invoice);
    }
    invoice.receipts.push(row);
  }
  return clients;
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
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const selected = rows.find((item) => item.id === selectedId) ?? rows[0];
  const preview = selected ? toReceipt(selected, issuer) : blankReceipt(issuer);
  const canExport = Boolean(selected);

  const download = async () => {
    if (!selected) return;
    setDownloading(true);
    try {
      const filename = `receipt-${(selected.invoiceNumber || "receipt").replace(/[^\w.-]+/g, "-")}.pdf`;
      if (window.matchMedia("(max-width: 767px)").matches) {
        await openReceiptPdf(preview);
      } else {
        await downloadReceiptPDF(preview, filename);
      }
      toast.success("Receipt PDF downloaded.");
    } catch {
      toast.error("The receipt PDF could not be generated.");
    } finally {
      setDownloading(false);
    }
  };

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
                      {invoice.receipts.map((item: PaymentReceiptRecord) => (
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
        <section className="space-y-3">
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={!canExport} onClick={() => setPreviewOpen(true)}>
              Receipt Preview
            </Button>
            <Button type="button" variant="outline" disabled={!canExport || downloading} onClick={() => void download()}>
              <Download className="h-4 w-4" />
              {downloading ? "Preparing…" : "Download PDF"}
            </Button>
          </div>
          <div className="overflow-hidden bg-neutral-100">
            <ReceiptPreview data={preview} />
          </div>
        </section>
      </div>
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="flex max-h-[90dvh] w-full max-w-[95vw] flex-col overflow-hidden overflow-y-hidden lg:max-w-[70vw]">
          <DialogHeader>
            <DialogTitle>Receipt preview</DialogTitle>
            <DialogDescription>
              {selected
                ? `${selected.recipientName || "Client"} · Receipt ID ${selected.invoiceNumber || "—"}`
                : "Select a receipt to preview it."}
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-hidden rounded-xl border">
            <ReceiptPreview data={preview} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPreviewOpen(false)}>
              Close
            </Button>
            <Button type="button" disabled={!canExport || downloading} onClick={() => void download()}>
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
