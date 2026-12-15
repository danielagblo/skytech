"use client";

import { createElement } from "react";
import {
  captureReactPreview,
  downloadBlob,
  openBlob,
} from "@/components/documents/capture-preview-pdf";
import ReceiptPreview, { type ReceiptPreviewData } from "./ReceiptPreview";

export async function receiptToPdfBlob(data: ReceiptPreviewData) {
  return captureReactPreview(createElement(ReceiptPreview, { data }));
}

export async function downloadReceiptPDF(data: ReceiptPreviewData, filename: string) {
  downloadBlob(await receiptToPdfBlob(data), filename);
}

export async function openReceiptPdf(data: ReceiptPreviewData) {
  openBlob(await receiptToPdfBlob(data));
}
