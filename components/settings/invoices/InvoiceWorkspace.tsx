"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { addDays, format } from "date-fns";
import {
  AlertCircle,
  Banknote,
  ChevronDown,
  Download,
  FilePlus2,
  LoaderCircle,
  Mail,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useDeals } from "@/hooks/useDeals";
import { usePermission } from "@/hooks/usePermission";
import {
  useCreateInvoice,
  useConfirmInvoiceReception,
  useDeleteInvoice,
  useInvoice,
  useInvoices,
  useRecordInvoicePayment,
  useSendInvoice,
  useUpdateInvoice,
  useVoidInvoice,
} from "@/hooks/useInvoices";
import { useDeal } from "@/hooks/useDeals";
import { useLead } from "@/hooks/useLeads";
import type { ApiResponse, PaymentMode } from "@/types/api.types";
import type {
  Invoice,
  InvoiceDraftRequest,
  InvoiceStatus,
} from "@/types/invoice.types";
import { formatCurrency, formatDate } from "@/lib/utils";
import api from "@/lib/axios";
import InvoicePreview, {
  type InvoiceData,
} from "@/components/invoices/InvoicePreview";
import ReceiptPreview, {
  type ReceiptPreviewData,
} from "@/components/settings/receipts/ReceiptPreview";
import { downloadReceiptPDF, openReceiptPdf } from "@/components/settings/receipts/receipt-pdf";
import {
  downloadInvoicePDF,
  openInvoicePdf,
} from "@/components/invoices/InvoicePDF";
import {
  detectInvoiceOffer,
  INVOICE_OFFERS,
  invoiceOfferById,
  invoiceOfferFromContext,
} from "@/lib/crm/invoice-offers";
import { clientWhatsAppUrl, invoiceContact } from "@/lib/crm/invoice-contact";

const itemSchema = z.object({
  description: z.string().trim().min(2, "Describe this line item.").max(500),
  quantity: z.number().positive("Quantity must be above zero."),
  unitPrice: z.number().min(0, "Unit price cannot be negative."),
  subLines: z.array(z.string().max(500)).default([]),
});
const draftSchema = z.object({
  dealId: z.string().min(1, "Select the related deal."),
  invoiceNumber: z.string().trim().max(50),
  recipientName: z.string().max(255),
  recipientCompany: z.string().max(255),
  recipientEmail: z.string().trim().max(255),
  recipientAddress: z.string(),
  issueDate: z.union([
    z.literal(""),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
  ]),
  taxRate: z.number().min(0).max(100),
  discountAmount: z.number().min(0),
  notes: z.string().max(1000),
  terms: z.string().max(1000),
  items: z.array(itemSchema).min(1, "Add at least one line item.").max(100),
});
type DraftValues = z.infer<typeof draftSchema>;

const sendSchema = z.object({
  email: z.string().trim().max(255),
  subject: z.string().max(255),
  message: z.string().max(5000),
});
type SendValues = z.infer<typeof sendSchema>;

const paymentSchema = z.object({
  amount: z.number().positive("Enter an amount above zero."),
  paymentMode: z.enum(["MOMO", "BANK_TRANSFER", "CASH", "CHEQUE"]),
  reference: z.string().max(100),
  paidAt: z.string().min(1, "Choose the payment date and time."),
});
type PaymentValues = z.infer<typeof paymentSchema>;

const defaultDraft = (): DraftValues => ({
  dealId: "",
  invoiceNumber: "",
  recipientName: "",
  recipientCompany: "",
  recipientEmail: "",
  recipientAddress: "",
  issueDate: "",
  taxRate: 0,
  discountAmount: 0,
  notes: "",
  terms: "Payment is due within 14 days. 50% is to be paid upfront.",
  items: [{ description: "Service", quantity: 1, unitPrice: 0, subLines: [] }],
});

const toDraftValues = (invoice: Invoice): DraftValues => ({
  dealId: invoice.dealId,
  invoiceNumber: invoice.invoiceNumber ?? "",
  recipientName: invoice.recipientName ?? "",
  recipientCompany: invoice.recipientCompany ?? "",
  recipientEmail: invoice.recipientEmail ?? "",
  recipientAddress: invoice.recipientAddress ?? "",
  issueDate: calendarDay(invoice.createdAt) || invoice.issueDate || "",
  taxRate: invoice.taxRate,
  discountAmount: invoice.discountAmount,
  notes: invoice.notes ?? "",
  terms: invoice.terms ?? "",
  items: invoice.items.map(
    ({ description, quantity, unitPrice, subLines }) => ({
      description,
      quantity,
      unitPrice,
      subLines: subLines ?? [],
    }),
  ),
});

const requestFrom = (values: DraftValues): InvoiceDraftRequest => ({
  dealId: values.dealId,
  invoiceNumber: values.invoiceNumber.trim(),
  recipientName: values.recipientName || undefined,
  recipientCompany: values.recipientCompany || undefined,
  recipientEmail: values.recipientEmail || undefined,
  recipientAddress: values.recipientAddress || undefined,
  issueDate: values.issueDate || undefined,
  currency: "GHS",
  taxRate: values.taxRate,
  discountAmount: values.discountAmount,
  notes: values.notes || undefined,
  terms: values.terms || undefined,
  items: values.items.map(({ description, quantity, unitPrice, subLines }) => ({
    description,
    quantity,
    unitPrice,
    subLines: (subLines ?? []).map((line) => line.trim()).filter(Boolean),
  })),
});

const displayNumber = (invoice: Invoice) =>
  invoice.invoiceNumber ?? `Draft ${invoice.id.slice(0, 8)}`;

const calendarDay = (value?: string | null) => {
  const match = String(value || "").match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
};

const dueOnFromIssue = (issueDate: string) =>
  issueDate ? addDays(new Date(`${issueDate}T00:00:00`), 14) : null;

const ItemSubLineEditor = ({
  form,
  index,
}: {
  form: UseFormReturn<DraftValues>;
  index: number;
}) => {
  const watched = useWatch({
    control: form.control,
    name: `items.${index}.subLines`,
  });
  const lines: string[] = Array.isArray(watched) ? watched : [];
  const append = () => {
    form.setValue(`items.${index}.subLines`, [...lines, ""], {
      shouldDirty: true,
    });
  };
  const removeAt = (subIndex: number) => {
    form.setValue(
      `items.${index}.subLines`,
      lines.filter((_, lineIndex) => lineIndex !== subIndex),
      { shouldDirty: true },
    );
  };
  return (
    <div className="mt-2 space-y-2 pl-10">
      {lines.map((_, subIndex) => (
        <div key={subIndex} className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">-</span>
          <Input
            className="h-8 text-sm"
            placeholder={`Breakdown line ${subIndex + 1}`}
            aria-label={`Breakdown line ${subIndex + 1} for item ${index + 1}`}
            {...form.register(`items.${index}.subLines.${subIndex}`)}
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => removeAt(subIndex)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="bg-amber-300/70 hover:bg-amber-300"
        onClick={append}
      >
        <Plus className="h-3.5 w-3.5" />
        Add breakdown
      </Button>
    </div>
  );
};

type StoredReceipt = {
  id: string;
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

function toReceiptPreview(
  receipt: StoredReceipt,
  issuer: InvoiceIssuerSettings,
): ReceiptPreviewData {
  const items = receipt.items.length
    ? receipt.items
    : [{ service: "Payment", qty: 1, cost: receipt.amount }];
  const subtotal = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
  const paid = new Date(receipt.paidAt);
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
    transactionDate: Number.isNaN(paid.getTime()) ? "—" : format(paid, "MMMM d, yyyy"),
    items,
    taxRatePercent: 0,
    taxAmount: 0,
    subtotal,
    total: subtotal,
    invoiceTotal: receipt.invoiceTotal,
    arrears: receipt.arrears,
  };
}

export interface InvoiceIssuerSettings {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  paymentInstructions?: string;
}

export const InvoiceWorkspace = ({
  issuerInfo = {},
}: {
  issuerInfo?: InvoiceIssuerSettings;
}) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InvoiceStatus>();
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [openReceiptsFor, setOpenReceiptsFor] = useState<string | null>(null);
  const [receiptPreviewOpen, setReceiptPreviewOpen] = useState(false);
  const [receiptPreviewData, setReceiptPreviewData] = useState<ReceiptPreviewData | null>(null);
  const [receiptDownloadingId, setReceiptDownloadingId] = useState<string | null>(null);
  const [receiptDeleteId, setReceiptDeleteId] = useState<string | null>(null);
  const [sendOpen, setSendOpen] = useState(false);
  const [receptionOverride, setReceptionOverride] = useState<
    Record<string, boolean>
  >({});
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [confirm, setConfirm] = useState<"delete" | "void" | null>(null);

  const { role } = usePermission();
  const canDeleteDocuments = role === "ADMIN";
  const queryClient = useQueryClient();
  const invoices = useInvoices({
    search: search || undefined,
    status,
    page: page - 1,
    size: 15,
  });
  const clientReceipts = useQuery({
    queryKey: ["receipts"],
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{
          content: StoredReceipt[];
        }>
      >("/receipts");
      return response.data.data.content ?? [];
    },
  });
  const selected = useInvoice(selectedId);
  const deals = useDeals({ page: 0, size: 100 });
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();
  const deleteInvoice = useDeleteInvoice();
  const deleteReceipt = useMutation({
    mutationFn: (id: string) => api.delete(`/receipts/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["receipts"] });
      setReceiptPreviewOpen(false);
      toast.success("Receipt deleted.");
    },
    onError: () => toast.error("The receipt could not be deleted."),
  });
  const voidInvoice = useVoidInvoice();
  const sendInvoice = useSendInvoice();
  const confirmReception = useConfirmInvoiceReception();
  const recordPayment = useRecordInvoicePayment();

  const form = useForm<DraftValues>({
    resolver: zodResolver(draftSchema),
    mode: "onBlur",
    defaultValues: defaultDraft(),
  });
  const items = useFieldArray({ control: form.control, name: "items" });
  const sendForm = useForm<SendValues>({
    resolver: zodResolver(sendSchema),
    mode: "onBlur",
    defaultValues: { email: "", subject: "", message: "" },
  });
  const paymentForm = useForm<PaymentValues>({
    resolver: zodResolver(paymentSchema),
    mode: "onBlur",
    defaultValues: {
      amount: 0,
      paymentMode: "BANK_TRANSFER",
      reference: "",
      paidAt: new Date().toISOString().slice(0, 16),
    },
  });
  const dealId = useWatch({ control: form.control, name: "dealId" });
  const linkedInvoices = useInvoices({ dealId: dealId || undefined, size: 20 });
  const draftValues = useWatch({ control: form.control });
  const paymentMode = useWatch({
    control: paymentForm.control,
    name: "paymentMode",
  });

  const invoice = selected.data;
  const selectedDeal = useDeal(dealId);
  const selectedLead = useLead(selectedDeal.data?.leadId ?? "");
  const editable = !invoice || invoice.status === "DRAFT";
  const busy = createInvoice.isPending || updateInvoice.isPending;
  const autofillDealRef = useRef("");
  const [offerId, setOfferId] = useState("");

  useEffect(() => {
    if (!invoice) {
      setOfferId("");
      return;
    }
    form.reset(toDraftValues(invoice));
    setOfferId(detectInvoiceOffer(invoice.items)?.id ?? "");
  }, [form, invoice]);

  useEffect(() => {
    if (!dealId || selectedId) return;
    const match = [...(linkedInvoices.data?.content ?? [])]
      .filter((item) => item.dealId === dealId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    if (match) setSelectedId(match.id);
  }, [dealId, linkedInvoices.data, selectedId]);

  useEffect(() => {
    const relatedLead = selectedLead.data;
    if (!dealId || !relatedLead || autofillDealRef.current === dealId) return;
    autofillDealRef.current = dealId;
    const leadName = [relatedLead.firstName, relatedLead.lastName]
      .filter(Boolean)
      .join(" ");
    form.setValue("recipientName", leadName || relatedLead.companyName || "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue("recipientCompany", relatedLead.companyName || "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue("recipientEmail", invoiceContact(
      relatedLead.email,
      relatedLead.phone1,
      relatedLead.whatsapp,
      relatedLead.phone2,
    ), {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue("recipientAddress", relatedLead.address || "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    const first = form.getValues("items.0");
    const contractTouched = Number(first?.unitPrice ?? 0) > 0;
    const descriptionTouched =
      Boolean(first?.description) && first?.description !== "Service";
    if (contractTouched || descriptionTouched) return;
    const matched = invoiceOfferFromContext(
      `${selectedDeal.data?.title ?? ""} ${relatedLead.service ?? ""}`,
      selectedDeal.data?.contractValue ?? 0,
    );
    if (matched) {
      setOfferId(matched.id);
      items.replace(
        matched.items.map((item) => ({
          description: item.description,
          quantity: 1,
          unitPrice: item.unitPrice,
          subLines: "subLines" in item ? item.subLines ?? [] : [],
        })),
      );
      return;
    }
    form.setValue("items.0.description", "Service", {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue(
      "items.0.unitPrice",
      selectedDeal.data?.contractValue ?? 0,
      {
        shouldValidate: true,
        shouldDirty: true,
      },
    );
    form.setValue("items.0.quantity", 1, {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [dealId, form, items, selectedLead.data, selectedDeal.data]);

  const selectInvoice = (item: Invoice) => {
    setSelectedId(item.id);
    sendForm.reset({
      email: item.recipientEmail ?? "",
      subject: item.invoiceNumber
        ? `Invoice ${item.invoiceNumber} from Skytech`
        : "",
      message: "Please find your invoice attached.",
    });
  };

  const applyOffer = (id: string) => {
    const offer = invoiceOfferById(id);
    if (!offer) return;
    setOfferId(offer.id);
    items.replace(
      offer.items.map((item) => ({
        description: item.description,
        quantity: 1,
        unitPrice: item.unitPrice,
        subLines: "subLines" in item ? item.subLines ?? [] : [],
      })),
    );
  };

  const startNew = () => {
    setSelectedId("");
    setOfferId("");
    form.reset(defaultDraft());
  };

  const save = form.handleSubmit(async (values) => {
    const request = requestFrom(values);
    if (invoice) {
      const response = await updateInvoice.mutateAsync({
        id: invoice.id,
        data: { ...request, version: invoice.version },
      });
      form.reset(toDraftValues(response.data.data));
      return;
    }
    const response = await createInvoice.mutateAsync(request);
    setSelectedId(response.data.data.id);
  });

  const download = async () => {
    if (!invoice) return;
    try {
      if (isMobile()) {
        await openInvoicePdf(previewData);
      } else {
        await downloadInvoicePDF(
          previewData,
          `${invoice.invoiceNumber ?? "invoice"}.pdf`,
        );
      }
      toast.success("Invoice PDF downloaded.");
    } catch {
      toast.error("The invoice PDF could not be generated.");
    }
  };

  const runConfirmedAction = async () => {
    if (!invoice || !confirm) return;
    if (confirm === "delete") {
      await deleteInvoice.mutateAsync(invoice.id);
      startNew();
    }
    if (confirm === "void") await voidInvoice.mutateAsync(invoice.id);
    setConfirm(null);
  };

  const actionPending =
    deleteInvoice.isPending || voidInvoice.isPending;
  const canSend = Boolean(
    invoice &&
    ["DRAFT", "ISSUED", "SENT", "SEND_FAILED"].includes(invoice.status),
  );
  const canPay = Boolean(
    invoice && !["SENDING", "PAID", "VOID"].includes(invoice.status),
  );
  const canVoid = Boolean(
    invoice &&
    invoice.amountPaid === 0 &&
    ["ISSUED", "SENT", "SEND_FAILED"].includes(invoice.status),
  );
  const previewLead = selectedLead.data;
  const previewLeadName = [previewLead?.firstName, previewLead?.lastName]
    .filter(Boolean)
    .join(" ");
  const previewRecipientName =
    draftValues.recipientName ||
    previewLeadName ||
    previewLead?.companyName ||
    "Recipient";
  const previewCompany =
    draftValues.recipientCompany || previewLead?.companyName || "";
  const previewEmail = invoiceContact(
    draftValues.recipientEmail || previewLead?.email,
    previewLead?.phone1,
    previewLead?.whatsapp,
    previewLead?.phone2,
  );
  const previewAddress =
    draftValues.recipientAddress || previewLead?.address || "";
  const chosenIssueDate =
    calendarDay(invoice?.createdAt) ||
    draftValues.issueDate ||
    format(new Date(), "yyyy-MM-dd");
  const dueOn = dueOnFromIssue(chosenIssueDate);
  const draftDue = dueOn;
  const previewDate = chosenIssueDate
    ? format(new Date(`${chosenIssueDate}T00:00:00`), "do MMMM yyyy")
    : invoice
      ? formatDate(invoice.createdAt)
      : "—";
  const previewDue = dueOn
    ? format(dueOn, "do MMMM yyyy")
    : invoice?.dueDate
      ? formatDate(invoice.dueDate)
      : "—";
  const previewData: InvoiceData = {
    issuerName: issuerInfo.name || "Skytech Ghana",
    issuerTagline: "Customer Relations",
    issuerEmail: issuerInfo.email || undefined,
    issuerPhone: issuerInfo.phone || undefined,
    issuerAddress: issuerInfo.address || undefined,
    issuerTaxId: issuerInfo.taxId || undefined,
    paymentInstructions: issuerInfo.paymentInstructions || undefined,
    logoUrl: "/assets/invoice_logo.png",
    clientName: previewRecipientName,
    clientCompany: previewCompany,
    clientAddress: [previewEmail, previewAddress].filter(Boolean).join("\n"),
    invoiceNo: draftValues.invoiceNumber?.trim() || "—",
    date: previewDate,
    dueDate: previewDue,
    items: (draftValues.items ?? []).map((item) => ({
      description: item.description || "Line item",
      rate: Number(item.unitPrice || 0),
      qty: Number(item.quantity || 0),
      subLines: (item.subLines ?? []).filter((line) => line.trim()),
    })),
    taxRatePercent: Number(draftValues.taxRate ?? 0) || 0,
    discountAmount: Number(draftValues.discountAmount ?? 0) || 0,
    amountPaid: invoice?.amountPaid ?? 0,
    notes: draftValues.notes || undefined,
    bankName: "Merchant",
    accountName: "BRICSKY TECH",
    accountNumber: "3182364624",
    signatureName: "Daniel K. Agblo",
    signatureUrl: "/assets/daniel-k-agblo-signature.png",
  };

  const isMobile = () => window.matchMedia("(max-width: 767px)").matches;
  const openPreview = async () => {
    try {
      await openInvoicePdf(previewData);
    } catch {
      toast.error("The invoice PDF could not be generated.");
    }
  };

  return (
    <div className="grid gap-2 xl:grid-cols-[minmax(680px,.98fr)_minmax(0,1.02fr)] min-[2200px]:grid-cols-[minmax(820px,.9fr)_1.1fr]">
      <section className="overflow-hidden border bg-card xl:min-h-[calc(100vh-125px)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-medium">
                {invoice ? displayNumber(invoice) : "New invoice draft"}
              </h2>
              {invoice && <StatusBadge status={invoice.status} />}
              {invoice?.status === "SENDING" && (
                <LoaderCircle className="h-4 w-4 animate-spin text-info" />
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {editable
                ? "The backend calculates every financial total when you save."
                : "Issued financial values are frozen and authoritative."}
            </p>
          </div>
          <Button variant="outline" onClick={startNew}>
            <FilePlus2 className="h-4 w-4" />
            New draft
          </Button>
        </div>

        {selected.isLoading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-12" />
            <Skeleton className="h-72" />
          </div>
        ) : (
          <form className="space-y-5 p-4 sm:p-5" onSubmit={save}>
            <fieldset
              disabled={!editable || busy}
              className="space-y-5 disabled:opacity-70"
            >
              <div>
                <div>
                  <Label>Related deal</Label>
                  <Select
                    value={dealId}
                    onValueChange={(value) =>
                      form.setValue("dealId", value, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a deal" />
                    </SelectTrigger>
                    <SelectContent>
                      {(deals.data?.content ?? []).map((deal) => (
                        <SelectItem key={deal.id} value={deal.id}>
                          {deal.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.dealId && (
                    <p className="text-xs text-danger">
                      {form.formState.errors.dealId.message}
                    </p>
                  )}
                </div>
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <section className="rounded-xl border bg-background p-4">
                    <h3 className="mb-3 text-sm font-semibold">Bill to</h3>
                    <div className="space-y-3">
                      <div>
                        <Label>Recipient name</Label>
                        <Input
                          {...form.register("recipientName")}
                          placeholder="Use lead details when blank"
                        />
                      </div>
                      <div>
                        <Label>Company</Label>
                        <Input {...form.register("recipientCompany")} />
                      </div>
                      <div>
                        <Label>Contact</Label>
                        <Input
                          {...form.register("recipientEmail")}
                          placeholder="Email, or phone if no email"
                        />
                        {form.formState.errors.recipientEmail && (
                          <p className="text-xs text-danger">
                            {form.formState.errors.recipientEmail.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>Billing address</Label>
                        <Input {...form.register("recipientAddress")} />
                      </div>
                    </div>
                  </section>
                  <section className="rounded-xl border bg-background p-4">
                    <h3 className="mb-3 text-sm font-semibold">From</h3>
                    <dl className="mb-4 space-y-2 rounded-lg bg-primary/10 p-3 text-xs">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Company</dt>
                        <dd className="font-medium">
                          {issuerInfo.name || "Skytech Ghana"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="truncate font-medium">
                          {issuerInfo.email || "Not configured"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Address</dt>
                        <dd className="truncate font-medium">
                          {issuerInfo.address || "Not configured"}
                        </dd>
                      </div>
                    </dl>
                    <div className="space-y-3">
                      <div>
                        <Label>Invoice date</Label>
                        <Input
                          type="date"
                          readOnly
                          disabled
                          tabIndex={-1}
                          aria-readonly="true"
                          className="disabled:opacity-100"
                          value={chosenIssueDate}
                        />
                      </div>
                      <div>
                        <Label>Due date</Label>
                        <Input
                          type="date"
                          readOnly
                          disabled
                          tabIndex={-1}
                          className="disabled:opacity-100"
                          value={draftDue ? format(draftDue, "yyyy-MM-dd") : ""}
                          aria-label="Due date, 14 days from the date the invoice was created"
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                          Valid for 14 days from the date the invoice was created.
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              <div className="max-w-md">
                <Label>Offer</Label>
                <Select
                  value={offerId || undefined}
                  onValueChange={applyOffer}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an offer" />
                  </SelectTrigger>
                  <SelectContent>
                    {INVOICE_OFFERS.map((offer) => (
                      <SelectItem key={offer.id} value={offer.id}>
                        {offer.name} · {offer.total.toLocaleString("en-GH")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-xs text-muted-foreground">
                  A website offer fills Software, Hosting, Domain, SEO/Blog, and
                  Maintenance. An SEO offer fills the optimisation line.
                </p>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[620px]">
                  <div className="mb-2 grid grid-cols-[1fr_86px_130px_38px] gap-2 bg-primary/70 px-3 py-2 text-sm font-medium text-black">
                    <span>Item</span>
                    <span>Quantity</span>
                    <span>Rate</span>
                    <span />
                  </div>
                  {items.fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="mb-2 border-b bg-background px-3 py-2"
                    >
                      <div className="grid grid-cols-[1fr_86px_130px_38px] gap-2">
                        <Input
                          aria-label={`Line item ${index + 1}`}
                          {...form.register(`items.${index}.description`)}
                        />
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          {...form.register(`items.${index}.quantity`, {
                            valueAsNumber: true,
                          })}
                        />
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          {...form.register(`items.${index}.unitPrice`, {
                            valueAsNumber: true,
                          })}
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={items.fields.length === 1}
                          onClick={() => items.remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <ItemSubLineEditor form={form} index={index} />
                    </div>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="w-full rounded-none bg-amber-300/70 text-foreground hover:bg-amber-300"
                    onClick={() =>
                      items.append({
                        description: "",
                        quantity: 1,
                        unitPrice: 0,
                        subLines: [],
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Add line item
                  </Button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(260px,.9fr)]">
                <div className="space-y-3">
                  <div>
                    <Label>Notes</Label>
                    <Textarea
                      className="min-h-20"
                      {...form.register("notes")}
                    />
                  </div>
                  <div>
                    <Label>Terms & conditions</Label>
                    <Textarea
                      className="min-h-28"
                      {...form.register("terms")}
                    />
                  </div>
                </div>
                <div className="space-y-3 rounded-xl border bg-muted/25 p-4">
                  <div className="grid grid-cols-[1fr_120px] items-center gap-3">
                    <Label>Tax rate (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      {...form.register("taxRate", { valueAsNumber: true })}
                    />
                    <Label>Discount amount</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      {...form.register("discountAmount", {
                        valueAsNumber: true,
                      })}
                    />
                  </div>
                  <div className="border-t pt-3">
                    <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                      <ShieldCheck className="h-4 w-4 text-success" />
                      Server-calculated totals
                    </div>
                    {invoice ? (
                      <dl className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Subtotal</dt>
                          <dd>{formatCurrency(invoice.subtotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Tax</dt>
                          <dd>{formatCurrency(invoice.taxAmount)}</dd>
                        </div>
                        <div className="flex justify-between border-t pt-2 text-base">
                          <dt>Total</dt>
                          <dd className="font-semibold">
                            {formatCurrency(invoice.total)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Paid</dt>
                          <dd>{formatCurrency(invoice.amountPaid || 0)}</dd>
                        </div>
                        <div className="flex justify-between text-base">
                          <dt>Balance due</dt>
                          <dd className="font-semibold">
                            {formatCurrency(invoice.balanceDue)}
                          </dd>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <dt>Draft version</dt>
                          <dd>{invoice.version}</dd>
                        </div>
                      </dl>
                    ) : (
                      <p className="text-xs leading-5 text-muted-foreground">
                        Save the draft to receive authoritative subtotal, tax,
                        total, and balance values from the backend.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </fieldset>

            {invoice?.status === "SEND_FAILED" && (
              <div className="rounded-xl border border-danger/30 bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950/30 dark:text-red-200">
                <p className="font-semibold">Delivery failed</p>
                <p className="mt-1">
                  {invoice.lastSendError ||
                    "The mail provider did not return a detailed error."}
                </p>
              </div>
            )}

            {invoice && invoice.status !== "VOID" && (
              <label className="flex items-start gap-3 rounded-xl border p-4">
                <Checkbox
                  className="mt-0.5"
                  checked={
                    receptionOverride[invoice.id] ?? invoice.receptionConfirmed
                  }
                  disabled={
                    invoice.receptionConfirmed || confirmReception.isPending
                  }
                  onCheckedChange={(checked) => {
                    if (!checked || invoice.receptionConfirmed) return;
                    setReceptionOverride((current) => ({
                      ...current,
                      [invoice.id]: true,
                    }));
                    confirmReception.mutate(invoice.id, {
                      onError: () =>
                        setReceptionOverride((current) => {
                          const next = { ...current };
                          delete next[invoice.id];
                          return next;
                        }),
                    });
                  }}
                />
                <span>
                  <span className="block text-sm font-semibold">
                    Invoice reception confirmed
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    Check only after the client has definitely received the
                    invoice by email, print, or in person.
                  </span>
                </span>
              </label>
            )}

            {invoice &&
              !previewEmail &&
              invoice.status !== "VOID" && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                  This client has no email or phone yet. Add a contact before sending the invoice.
                </div>
              )}

            <div className="flex flex-wrap justify-end gap-2 border-t pt-5 sm:[&_button]:min-w-36">
              {editable && (
                <Button type="submit" disabled={busy}>
                  {busy
                    ? "Saving…"
                    : invoice
                      ? "Save full draft"
                      : "Create draft"}
                </Button>
              )}
              {canDeleteDocuments && invoice && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setConfirm("delete")}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete invoice
                </Button>
              )}
              {invoice && invoice.status !== "VOID" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void download()}
                >
                  <Download className="h-4 w-4" />
                  Invoice PDF
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (isMobile()) void openPreview();
                  else setPreviewOpen(true);
                }}
              >
                Preview invoice
              </Button>
              {canSend && (
                <Button type="button" onClick={() => setSendOpen(true)}>
                  <Send className="h-4 w-4" />
                  {invoice?.status === "SEND_FAILED" ? "Retry send" : "Send"}
                </Button>
              )}
              {canPay && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    paymentForm.setValue("amount", invoice?.balanceDue ?? 0);
                    setPaymentOpen(true);
                  }}
                >
                  <Banknote className="h-4 w-4" />
                  Record payment
                </Button>
              )}
              {canVoid && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setConfirm("void")}
                >
                  Void invoice
                </Button>
              )}
            </div>
          </form>
        )}
      </section>

      <Dialog open={receiptPreviewOpen} onOpenChange={setReceiptPreviewOpen}>
        <DialogContent className="w-full max-w-[95vw] overflow-hidden overflow-y-hidden sm:max-w-[34rem]">
          <DialogHeader>
            <DialogTitle>Receipt preview</DialogTitle>
            <DialogDescription>
              {receiptPreviewData
                ? `${receiptPreviewData.recipientName} · Receipt ID ${receiptPreviewData.receiptNo} · Payment Ref ${receiptPreviewData.paymentRef || "—"}`
                : "Select a receipt under an invoice."}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border">
            {receiptPreviewData ? <ReceiptPreview data={receiptPreviewData} /> : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReceiptPreviewOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="w-full max-w-[95vw] overflow-hidden overflow-y-hidden sm:max-w-[34rem]">
          <DialogHeader>
            <DialogTitle>Invoice preview</DialogTitle>
            <DialogDescription>
              Live preview of the current draft following the invoice template.
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border">
            <InvoicePreview data={previewData} />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewOpen(false)}
            >
              Close
            </Button>
            <Button type="button" onClick={() => void openPreview()}>
              Open as PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <section className="h-fit min-h-[520px] overflow-hidden border bg-card xl:min-h-[calc(100vh-125px)]">
        <div className="flex flex-wrap gap-2 border-b p-4">
          <div className="relative min-w-52 flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search invoices"
            />
          </div>
          <Select
            value={status ?? "ALL"}
            onValueChange={(value) => {
              setStatus(value === "ALL" ? undefined : (value as InvoiceStatus));
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {[
                "DRAFT",
                "ISSUED",
                "SENDING",
                "SENT",
                "SEND_FAILED",
                "PARTIALLY_PAID",
                "PAID",
                "VOID",
              ].map((value) => (
                <SelectItem key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {invoices.isLoading ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : invoices.isError ? (
          <EmptyState
            icon={AlertCircle}
            title="Invoices could not be loaded"
            message="Check your connection and access, then try again."
          />
        ) : (invoices.data?.content.length ?? 0) === 0 ? (
          <EmptyState
            icon={Mail}
            title="No invoices found"
            message="Create a draft or adjust the current filters."
          />
        ) : (
          <div className="divide-y overflow-x-auto">
            <div className="grid min-w-[520px] grid-cols-[1fr_auto] gap-3 bg-muted/70 px-4 py-3 text-xs font-medium text-muted-foreground">
              <span>Invoice and customer</span>
              <span className="text-right">Updated</span>
            </div>
            {invoices.data?.content.map((item) => {
              const invoiceReceipts = (clientReceipts.data ?? []).filter(
                (receipt) =>
                  item.invoiceNumber &&
                  receipt.invoiceNumber === item.invoiceNumber,
              );
              const receiptsOpen = openReceiptsFor === item.id;
              return (
                <div
                  key={item.id}
                  className={`min-w-[520px] ${selectedId === item.id ? "bg-primary/10" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => selectInvoice(item)}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-3 p-4 text-left transition hover:bg-muted/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {displayNumber(item)}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">
                        {item.recipientName ||
                          item.recipientCompany ||
                          "Recipient from deal"}{" "}
                        · {formatCurrency(item.total)}
                      </span>
                    </span>
                    <span className="text-right">
                      <StatusBadge status={item.status} />
                      <span className="mt-1 block text-[11px] text-muted-foreground">
                        {formatDate(item.updatedAt)}
                      </span>
                    </span>
                  </button>
                  <div className="border-t px-4 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenReceiptsFor((current) => (current === item.id ? null : item.id))
                      }
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#04095B]"
                    >
                      <span>
                        Receipts ({invoiceReceipts.length})
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition ${receiptsOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {receiptsOpen ? (
                      invoiceReceipts.length === 0 ? (
                        <p className="py-3 text-xs text-muted-foreground">
                          No receipts have been recorded for this invoice yet.
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-2 pb-2">
                          {invoiceReceipts.map((receipt) => (
                            <li
                              key={receipt.id}
                              className="flex flex-col gap-2 rounded-lg border bg-background px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">
                                  Payment Ref {receipt.transactionId || "—"}
                                </span>
                                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                  {formatCurrency(receipt.amount)} ·{" "}
                                  {formatDate(receipt.paidAt)}
                                  {(receipt.arrears ?? 0) >= 1
                                    ? ` · Arrears ${formatCurrency(receipt.arrears)}`
                                    : ""}
                                </span>
                              </span>
                              <span className="flex shrink-0 flex-wrap gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setReceiptPreviewData(toReceiptPreview(receipt, issuerInfo));
                                    setReceiptPreviewOpen(true);
                                  }}
                                >
                                  Preview receipt
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={receiptDownloadingId === receipt.id}
                                  onClick={() => {
                                    const data = toReceiptPreview(receipt, issuerInfo);
                                    const filename = `receipt-${(receipt.invoiceNumber || "receipt").replace(/[^\w.-]+/g, "-")}-${(receipt.transactionId || "payment").replace(/[^\w.-]+/g, "-")}.pdf`;
                                    setReceiptDownloadingId(receipt.id);
                                    void (async () => {
                                      try {
                                        if (window.matchMedia("(max-width: 767px)").matches) {
                                          await openReceiptPdf(data);
                                        } else {
                                          await downloadReceiptPDF(data, filename);
                                        }
                                        toast.success("Receipt PDF downloaded.");
                                      } catch {
                                        toast.error("The receipt PDF could not be generated.");
                                      } finally {
                                        setReceiptDownloadingId(null);
                                      }
                                    })();
                                  }}
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  {receiptDownloadingId === receipt.id ? "Preparing…" : "Download receipt PDF"}
                                </Button>
                                {canDeleteDocuments ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    disabled={deleteReceipt.isPending}
                                    onClick={() => setReceiptDeleteId(receipt.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Delete receipt
                                  </Button>
                                ) : null}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <Pagination
          page={page}
          totalPages={Math.max(invoices.data?.totalPages ?? 1, 1)}
          onPageChange={setPage}
        />
      </section>

      <Dialog open={sendOpen} onOpenChange={setSendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send invoice</DialogTitle>
            <DialogDescription>
              Leave email blank to send through the client phone or WhatsApp.
              The PDF downloads so it can be attached.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={sendForm.handleSubmit(async (values) => {
              if (!invoice) return;
              const typed = values.email.trim();
              const looksLikeEmail = typed.includes("@");
              const phone =
                invoiceContact(
                  "",
                  previewLead?.phone1,
                  previewLead?.whatsapp,
                  previewLead?.phone2,
                ) || (!looksLikeEmail ? typed : "");
              const message =
                values.message.trim() ||
                `Your Skytech Ghana invoice ${invoice.invoiceNumber || ""} is ready.`;
              await download();
              if (looksLikeEmail) {
                window.open(
                  `mailto:${typed}?subject=${encodeURIComponent(values.subject || `Invoice ${invoice.invoiceNumber || ""} from Skytech Ghana`)}&body=${encodeURIComponent(message)}`,
                );
              } else {
                const chat = clientWhatsAppUrl(phone, message);
                if (!chat) {
                  toast.error("Add a phone number or email before sending this invoice.");
                  return;
                }
                window.open(chat, "_blank", "noopener,noreferrer");
              }
              await sendInvoice.mutateAsync({
                id: invoice.id,
                data: {
                  email: looksLikeEmail ? typed : undefined,
                  subject: values.subject || undefined,
                  message: message || undefined,
                },
              });
              setSendOpen(false);
            })}
          >
            <div>
              <Label>Email</Label>
              <Input
                {...sendForm.register("email")}
                placeholder="Optional. Phone is used when this is blank."
              />
              {sendForm.formState.errors.email && (
                <p className="text-xs text-danger">
                  {sendForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div>
              <Label>Subject</Label>
              <Input {...sendForm.register("subject")} />
            </div>
            <div>
              <Label>Message</Label>
              <Textarea
                className="min-h-28"
                {...sendForm.register("message")}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSendOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={sendInvoice.isPending}>
                {sendInvoice.isPending ? "Sending…" : "Send invoice"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record invoice payment</DialogTitle>
            <DialogDescription>
              This also creates the related PAYMENT deal log. Do not add another
              payment log.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={paymentForm.handleSubmit(async (values) => {
              if (!invoice) return;
              await recordPayment.mutateAsync({
                id: invoice.id,
                data: {
                  amount: values.amount,
                  paymentMode: values.paymentMode,
                  reference: values.reference || undefined,
                  paidAt: new Date(values.paidAt).toISOString(),
                },
              });
              setPaymentOpen(false);
            })}
          >
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                min="0.01"
                max={invoice?.balanceDue}
                step="0.01"
                {...paymentForm.register("amount", { valueAsNumber: true })}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Current backend balance:{" "}
                {formatCurrency(invoice?.balanceDue ?? 0)}
              </p>
              {paymentForm.formState.errors.amount && (
                <p className="text-xs text-danger">
                  {paymentForm.formState.errors.amount.message}
                </p>
              )}
            </div>
            <div>
              <Label>Payment mode</Label>
              <Select
                value={paymentMode}
                onValueChange={(value: PaymentMode) =>
                  paymentForm.setValue("paymentMode", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["MOMO", "BANK_TRANSFER", "CASH", "CHEQUE"].map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {mode.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Reference</Label>
              <Input {...paymentForm.register("reference")} />
            </div>
            <div>
              <Label>Paid at</Label>
              <Input
                type="datetime-local"
                {...paymentForm.register("paidAt")}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPaymentOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={recordPayment.isPending}>
                {recordPayment.isPending ? "Recording…" : "Record payment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm === "delete" ? "Delete this invoice?" : "Void this invoice?"}
        description={
          confirm === "delete"
            ? "This removes the invoice and the receipts recorded under it. The deal will not create them again."
            : "The invoice will be marked void. Only unpaid issued invoices can be voided."
        }
        confirmLabel={confirm === "delete" ? "Delete invoice" : "Void invoice"}
        pending={actionPending}
        onConfirm={() => void runConfirmedAction()}
      />
      <ConfirmModal
        open={Boolean(receiptDeleteId)}
        onOpenChange={(open) => !open && setReceiptDeleteId(null)}
        title="Delete this receipt?"
        description="This removes the receipt. The payment stays on the deal, and the receipt will not be created again."
        confirmLabel="Delete receipt"
        pending={deleteReceipt.isPending}
        onConfirm={() => {
          if (!receiptDeleteId) return;
          const id = receiptDeleteId;
          setReceiptDeleteId(null);
          deleteReceipt.mutate(id);
        }}
      />
    </div>
  );
};
