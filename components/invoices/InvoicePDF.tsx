"use client";

import { createElement } from "react";
import {
  captureReactPreview,
  downloadBlob,
  openBlob,
} from "@/components/documents/capture-preview-pdf";
import InvoicePreview, { type InvoiceData } from "./InvoicePreview";

export type { InvoiceData, InvoiceLineItem } from "./InvoicePreview";

export async function invoiceToPdfBlob(invoice: InvoiceData) {
  return captureReactPreview(createElement(InvoicePreview, { data: invoice }));
}

export async function downloadInvoicePDF(data: InvoiceData, filename = "invoice.pdf") {
  downloadBlob(await invoiceToPdfBlob(data), filename);
}

export async function openInvoicePdf(data: InvoiceData) {
  openBlob(await invoiceToPdfBlob(data));
}
