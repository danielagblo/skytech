"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { addDays, format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import type { Deal, DealLog } from "@/types/deal.types";
import type { Invoice } from "@/types/invoice.types";
import type { Lead } from "@/types/lead.types";
import type { ApiResponse } from "@/types/api.types";
import { useDeal } from "@/hooks/useDeals";
import { useInvoices } from "@/hooks/useInvoices";
import { useLead } from "@/hooks/useLeads";
import { formatDate } from "@/lib/utils";
import { invoiceOfferById, invoiceOfferFromContext } from "@/lib/crm/invoice-offers";
import { clientWhatsAppUrl, invoiceContact } from "@/lib/crm/invoice-contact";
import { leadsService } from "@/services/leads.service";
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
  dealId?: string | null;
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

function rowsOf<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const record = value as { content?: unknown; data?: unknown };
    if (Array.isArray(record.content)) return record.content as T[];
    if (record.data) return rowsOf<T>(record.data);
  }
  return [];
}

function money(value: number) {
  return Math.round(value * 100) / 100;
}

function invoiceCode(dealId: string) {
  const compact = dealId.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
  return `INV-${compact || "000000"}`;
}

function prettyDay(value?: string | null) {
  if (!value) return "—";
  const day = String(value).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return format(new Date(`${day}T00:00:00`), "do MMMM yyyy");
  }
  return formatDate(value);
}

function invoicePreviewData(invoice: Invoice, lead?: Lead): InvoiceData {
  return {
    issuerName: ISSUER.name,
    issuerEmail: ISSUER.email,
    issuerPhone: ISSUER.phone,
    issuerAddress: ISSUER.address,
    paymentInstructions: ISSUER.paymentInstructions,
    clientName: invoice.recipientName || "Client",
    clientCompany: invoice.recipientCompany || "",
    clientAddress: [
      invoiceContact(
        invoice.recipientEmail || lead?.email,
        lead?.phone1,
        lead?.whatsapp,
        lead?.phone2,
      ),
      invoice.recipientAddress,
    ]
      .filter(Boolean)
      .join("\n"),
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

function clientName(deal: Deal | undefined, lead: Lead | undefined) {
  const name = [lead?.firstName, lead?.lastName].filter(Boolean).join(" ").trim();
  return name || lead?.companyName || deal?.title || "Client";
}

function invoiceFromLog(deal: Deal | undefined, lead: Lead | undefined, log: DealLog): InvoiceData {
  const agreed = Number(log.settlementValue || deal?.contractValue || 0);
  const offer =
    invoiceOfferById(String(log.offerId || "")) ??
    invoiceOfferFromContext(
      `${deal?.title || ""} ${lead?.service || ""} ${lead?.description || ""}`,
      agreed,
    );
  const subtotal = offer ? offer.total : agreed;
  const discount = offer && agreed > 0 && agreed + 0.009 < offer.total ? money(offer.total - agreed) : 0;
  const created = log.createdAt || new Date().toISOString();
  return {
    issuerName: ISSUER.name,
    issuerEmail: ISSUER.email,
    issuerPhone: ISSUER.phone,
    issuerAddress: ISSUER.address,
    paymentInstructions: ISSUER.paymentInstructions,
    clientName: clientName(deal, lead),
    clientCompany: lead?.companyName || "",
    clientAddress: [
      invoiceContact(lead?.email, lead?.phone1, lead?.whatsapp, lead?.phone2),
      lead?.address,
    ]
      .filter(Boolean)
      .join("\n"),
    invoiceNo: log.invoiceNumber || invoiceCode(deal?.id || log.dealId),
    date: prettyDay(created),
    dueDate: prettyDay(addDays(new Date(created), 14).toISOString()),
    items: offer
      ? offer.items.map((item) => ({
          description: item.description,
          rate: item.unitPrice,
          qty: 1,
          subLines: "subLines" in item ? item.subLines : undefined,
        }))
      : [{ description: deal?.title || "Service", rate: agreed, qty: 1 }],
    taxRatePercent: 0,
    discountAmount: discount,
    amountPaid: Number(deal?.totalPaid || 0),
    bankName: "Merchant",
    accountName: "BRICSKY TECH",
    accountNumber: "3182364624",
    signatureName: "Daniel K. Agblo",
    signatureUrl: "/assets/daniel-k-agblo-signature.png",
  };
}

function receiptFromLog(
  deal: Deal | undefined,
  lead: Lead | undefined,
  log: DealLog,
  invoiceNo: string,
): ReceiptPreviewData {
  const amount = Number(log.amountPaid || 0);
  const agreed = Number(deal?.contractValue || 0);
  const paidBefore = Math.max(0, Number(deal?.totalPaid || 0) - amount);
  const balance = money(agreed - paidBefore - amount);
  return {
    companyName: ISSUER.name,
    tagline: "Software's & Technology Systems",
    phone: ISSUER.phone,
    email: ISSUER.email,
    address: ISSUER.address,
    recipientName: clientName(deal, lead),
    recipientAddress: [
      lead?.companyName,
      lead?.address,
      invoiceContact(lead?.email, lead?.phone1, lead?.whatsapp, lead?.phone2),
    ].filter(Boolean).join("\n"),
    receiptNo: invoiceNo,
    paymentRef: log.receiptNumber || "—",
    transactionDate: prettyDay(log.createdAt),
    items: [{ service: deal?.title || "Payment", description: log.body || undefined, qty: 1, cost: amount }],
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal: amount,
    total: amount,
    invoiceTotal: agreed > 0 ? agreed : null,
    arrears: agreed > 0 && balance >= 1 ? balance : null,
  };
}

export function LogDocuments({ dealId, log }: { dealId: string; log: DealLog }) {
  const settlement = log.logType === "SETTLEMENT";
  const payment = log.logType === "PAYMENT" && Number(log.amountPaid || 0) > 0;
  const dealQuery = useDeal(dealId);
  const leadQuery = useLead(dealQuery.data?.leadId || "");
  const invoices = useInvoices({ dealId, size: 20 });
  const receipts = useQuery({
    queryKey: ["receipts", dealId],
    enabled: payment,
    queryFn: async () => {
      const response = await api.get<ApiResponse<{ content: StoredReceipt[] }>>("/receipts", {
        params: { deal_id: dealId },
      });
      return rowsOf<StoredReceipt>(response.data.data);
    },
  });
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [invoiceView, setInvoiceView] = useState<InvoiceData | null>(null);
  const [receiptView, setReceiptView] = useState<ReceiptPreviewData | null>(null);

  const currentDeal = () => dealQuery.data;
  const currentLead = () => leadQuery.data;

  const resolveInvoice = async () => {
    let deal = currentDeal();
    if (!deal) {
      const freshDeal = await dealQuery.refetch();
      deal = freshDeal.data;
    }
    let lead = currentLead();
    if (deal?.leadId && !lead) {
      try {
        lead = (await leadsService.getById(deal.leadId)).data.data;
      } catch {
        lead = undefined;
      }
    }
    try {
      const fresh = await invoices.refetch();
      const list = rowsOf<Invoice>(fresh.data);
      const stored =
        list.find((item) => item.dealId === dealId) ??
        list.find((item) => item.invoiceNumber) ??
        list[0];
      if (stored) return invoicePreviewData(stored, lead);
    } catch {
      // The logged settlement can still be shown.
    }
    return invoiceFromLog(deal, lead, log);
  };

  const resolveReceipt = async (invoiceNo: string) => {
    try {
      const fresh = await receipts.refetch();
      const list = rowsOf<StoredReceipt>(fresh.data ?? receipts.data);
      const amount = Number(log.amountPaid || 0);
      const stored =
        list.find((item) => item.dealLogId === log.id) ??
        list.find(
          (item) =>
            item.dealId === dealId &&
            item.transactionId &&
            item.transactionId === log.receiptNumber,
        ) ??
        list.find((item) => item.dealId === dealId && Number(item.amount) === amount);
      if (stored) return receiptPreviewData(stored);
    } catch {
      // The logged payment can still be shown.
    }
    return receiptFromLog(currentDeal(), currentLead(), log, invoiceNo);
  };

  if (!settlement && !payment) {
    return <MoreHorizontal className="ml-auto h-4 w-4 text-muted-foreground" />;
  }

  const openInvoice = async () => {
    try {
      const data = await resolveInvoice();
      setInvoiceView(data);
      setInvoiceOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The invoice could not be opened.");
    }
  };

  const saveInvoice = async (data = invoiceView) => {
    try {
      const next = data ?? (await resolveInvoice());
      setInvoiceView(next);
      const filename = `${next.invoiceNo || "invoice"}.pdf`;
      if (isMobile()) await openInvoicePdf(next);
      else await downloadInvoicePDF(next, filename);
      return next;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The invoice could not be downloaded.");
      return null;
    }
  };

  const sendInvoice = async () => {
    const next = await saveInvoice();
    if (!next) return;
    const lead = currentLead();
    const email = lead?.email?.trim() || "";
    const phone = lead?.whatsapp?.trim() || lead?.phone1?.trim() || lead?.phone2?.trim() || "";
    const message = `Hello ${next.clientName || ""}, your Skytech Ghana invoice ${next.invoiceNo || ""} is ready. The PDF has been downloaded so it can be attached.`.trim();
    if (email) {
      window.open(
        `mailto:${email}?subject=${encodeURIComponent(`Invoice ${next.invoiceNo || ""} from Skytech Ghana`)}&body=${encodeURIComponent(message)}`,
      );
      toast.success("Invoice downloaded. Attach the PDF to the email.");
      return;
    }
    const chat = clientWhatsAppUrl(phone, message);
    if (chat) {
      window.open(chat, "_blank", "noopener,noreferrer");
      toast.success("Invoice downloaded. Attach the PDF in WhatsApp.");
      return;
    }
    toast.success("Invoice downloaded. Add a phone number on the client to send it.");
  };

  const openReceipt = async () => {
    try {
      const invoice = await resolveInvoice();
      const data = await resolveReceipt(invoice.invoiceNo);
      setReceiptView(data);
      setReceiptOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The receipt could not be opened.");
    }
  };

  const saveReceipt = async (data?: ReceiptPreviewData | null) => {
    try {
      const invoice = await resolveInvoice();
      const next = data ?? (await resolveReceipt(invoice.invoiceNo));
      setReceiptView(next);
      const filename = `receipt-${(next.receiptNo || "receipt").replace(/[^\w.-]+/g, "-")}-${(next.paymentRef || "payment").replace(/[^\w.-]+/g, "-")}.pdf`;
      if (isMobile()) await openReceiptPdf(next);
      else await downloadReceiptPDF(next, filename);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The receipt could not be downloaded.");
    }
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
            <>
              <DropdownMenuItem onSelect={() => void openInvoice()}>
                Preview invoice
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void sendInvoice()}>
                Send invoice
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem onSelect={() => void openReceipt()}>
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
        <DialogContent className="w-full max-w-[95vw] overflow-hidden overflow-y-hidden sm:max-w-[34rem]">
          <DialogHeader>
            <DialogTitle>Invoice preview</DialogTitle>
            <DialogDescription>
              {invoiceView?.invoiceNo ? `Invoice ${invoiceView.invoiceNo}` : "Invoice"}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border">
            {invoiceView ? <InvoicePreview data={invoiceView} /> : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setInvoiceOpen(false)}>
              Close
            </Button>
            <Button type="button" variant="outline" onClick={() => void saveInvoice()}>
              Download PDF
            </Button>
            <Button type="button" onClick={() => void sendInvoice()}>
              Send invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="w-full max-w-[95vw] overflow-hidden overflow-y-hidden sm:max-w-[34rem]">
          <DialogHeader>
            <DialogTitle>Receipt preview</DialogTitle>
            <DialogDescription>
              {receiptView
                ? `Receipt ID ${receiptView.receiptNo || "—"} · Payment Ref ${receiptView.paymentRef || "—"}`
                : "Receipt"}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border">
            {receiptView ? <ReceiptPreview data={receiptView} /> : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReceiptOpen(false)}>
              Close
            </Button>
            <Button type="button" onClick={() => void saveReceipt(receiptView)}>
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
