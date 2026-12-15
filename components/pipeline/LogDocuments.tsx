"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import type { DealLog } from "@/types/deal.types";
import type { Invoice } from "@/types/invoice.types";
import type { ApiResponse } from "@/types/api.types";
import { useInvoices } from "@/hooks/useInvoices";
import { formatDate } from "@/lib/utils";
import api from "@/lib/axios";
import InvoicePreview, { type InvoiceData } from "@/components/invoices/InvoicePreview";
import { downloadInvoicePDF, openInvoicePdf } from "@/components/invoices/InvoicePDF";
import ReceiptPreview, {
  type ReceiptPreviewData,
} from "@/components/settings/receipts/ReceiptPreview";
import { downloadReceiptPDF, openReceiptPdf } from "@/components/settings/receipts/receipt-pdf";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ISSUER = {
  name: "Skytech Ghana",
  email: "Sales@skytechghana.com",
  phone: "0538311626",
  address: "Spintex Road, Dnor Plaza",
  paymentInstructions: "Merchant No: 3182364624\nAccount Name: BRICSKY TECH",
};

type StoredReceipt = {
  id: string;
  dealLogId?: string;
  invoiceNumber: string | null;
  transactionId: string;
  amount: number;
  recipientName: string;
  recipientAddress: string | null;
  items: Array<{ service: string; description?: string; qty: number; cost: number }>;
  paidAt: string;
  invoiceTotal?: number | null;
  arrears?: number | null;
};

function prettyDay(value?: string | null) {
  if (!value) return "—";
  const day = String(value).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return format(new Date(`${day}T00:00:00`), "do MMMM yyyy");
  }
  return formatDate(value);
}

function invoicePreviewData(invoice: Invoice): InvoiceData {
  return {
    issuerName: ISSUER.name,
    issuerEmail: ISSUER.email,
    issuerPhone: ISSUER.phone,
    issuerAddress: ISSUER.address,
    paymentInstructions: ISSUER.paymentInstructions,
    clientName: invoice.recipientName || "Client",
    clientCompany: invoice.recipientCompany || "",
    clientAddress: [invoice.recipientEmail, invoice.recipientAddress].filter(Boolean).join("\n"),
    invoiceNo: invoice.invoiceNumber || "—",
    date: prettyDay(invoice.createdAt),
    dueDate: prettyDay(invoice.dueDate),
    items: (invoice.items.length ? invoice.items : [{ description: "Service", quantity: 1, unitPrice: invoice.total }]).map(
      (item) => ({
        description: item.description || "Line item",
        rate: Number(item.unitPrice || 0),
        qty: Number(item.quantity || 0),
        subLines: item.subLines ?? [],
      }),
    ),
    taxRatePercent: Number(invoice.taxRate || 0),
    discountAmount: Number(invoice.discountAmount || 0),
    amountPaid: Number(invoice.amountPaid || 0),
    notes: invoice.notes || undefined,
    bankName: "Merchant",
    accountName: "BRICSKY TECH",
    accountNumber: "3182364624",
    signatureName: "Daniel K. Agblo",
    signatureUrl: "/assets/daniel-k-agblo-signature.png",
  };
}

function receiptPreviewData(receipt: StoredReceipt): ReceiptPreviewData {
  const items = receipt.items.length
    ? receipt.items
    : [{ service: "Payment", qty: 1, cost: receipt.amount }];
  const subtotal = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
  return {
    companyName: ISSUER.name,
    tagline: "Software's & Technology Systems",
    phone: ISSUER.phone,
    email: ISSUER.email,
    address: ISSUER.address,
    recipientName: receipt.recipientName || "Client",
    recipientAddress: receipt.recipientAddress || "",
    receiptNo: receipt.invoiceNumber || "—",
    paymentRef: receipt.transactionId || "—",
    transactionDate: prettyDay(receipt.paidAt),
    items,
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal,
    total: subtotal,
    invoiceTotal: receipt.invoiceTotal,
    arrears: receipt.arrears,
  };
}

function isMobile() {
  return window.matchMedia("(max-width: 767px)").matches;
}

export function LogDocuments({ dealId, log }: { dealId: string; log: DealLog }) {
  const settlement = log.logType === "SETTLEMENT";
  const payment = log.logType === "PAYMENT" && Number(log.amountPaid || 0) > 0;
  const invoices = useInvoices({ dealId, size: 20 });
  const receipts = useQuery({
    queryKey: ["receipts"],
    enabled: payment,
    queryFn: async () => {
      const response = await api.get<ApiResponse<{ content: StoredReceipt[] }>>("/receipts");
      return response.data.data.content ?? [];
    },
  });
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const invoice = (invoices.data?.content ?? []).find((item) => item.invoiceNumber) ?? invoices.data?.content?.[0];
  const receipt = (receipts.data ?? []).find((item) => item.dealLogId === log.id);
  const invoiceData = invoice ? invoicePreviewData(invoice) : null;
  const receiptData = receipt ? receiptPreviewData(receipt) : null;

  if (!settlement && !payment) {
    return <MoreHorizontal className="ml-auto h-4 w-4 text-muted-foreground" />;
  }

  const saveInvoice = async () => {
    if (!invoiceData || !invoice) {
      toast.error("The invoice is not ready yet.");
      return;
    }
    const filename = `${invoice.invoiceNumber || "invoice"}.pdf`;
    if (isMobile()) await openInvoicePdf(invoiceData);
    else await downloadInvoicePDF(invoiceData, filename);
  };

  const saveReceipt = async () => {
    if (!receiptData || !receipt) {
      toast.error("The receipt is not ready yet.");
      return;
    }
    const filename = `receipt-${(receipt.invoiceNumber || "receipt").replace(/[^\w.-]+/g, "-")}-${(receipt.transactionId || "payment").replace(/[^\w.-]+/g, "-")}.pdf`;
    if (isMobile()) await openReceiptPdf(receiptData);
    else await downloadReceiptPDF(receiptData, filename);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"
          aria-label={settlement ? "Invoice actions" : "Receipt actions"}
        >
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {settlement ? (
            <DropdownMenuItem
              onSelect={() => {
                if (!invoiceData) {
                  toast.error("The invoice is not ready yet.");
                  return;
                }
                setInvoiceOpen(true);
              }}
            >
              Preview invoice
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem
                onSelect={() => {
                  if (!receiptData) {
                    toast.error("The receipt is not ready yet.");
                    return;
                  }
                  setReceiptOpen(true);
                }}
              >
                Preview receipt
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void saveReceipt()}>
                Download PDF
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={invoiceOpen} onOpenChange={setInvoiceOpen}>
        <DialogContent className="w-full max-w-[95vw] lg:max-w-[70vw]">
          <DialogHeader>
            <DialogTitle>Invoice preview</DialogTitle>
            <DialogDescription>
              {invoice?.invoiceNumber ? `Invoice ${invoice.invoiceNumber}` : "Invoice"}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[80vh] w-full overflow-y-auto rounded-xl border">
            {invoiceData ? <InvoicePreview data={invoiceData} /> : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setInvoiceOpen(false)}>
              Close
            </Button>
            <Button type="button" onClick={() => void saveInvoice()}>
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="w-full max-w-[95vw] lg:max-w-[70vw]">
          <DialogHeader>
            <DialogTitle>Receipt preview</DialogTitle>
            <DialogDescription>
              {receipt
                ? `Receipt ID ${receipt.invoiceNumber || "—"} · Payment Ref ${receipt.transactionId || "—"}`
                : "Receipt"}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[80vh] w-full overflow-y-auto rounded-xl border">
            {receiptData ? <ReceiptPreview data={receiptData} /> : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReceiptOpen(false)}>
              Close
            </Button>
            <Button type="button" onClick={() => void saveReceipt()}>
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
