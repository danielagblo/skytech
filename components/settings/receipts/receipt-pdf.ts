"use client";

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { ReceiptPreviewData } from "./ReceiptPreview";

const NAVY = rgb(4 / 255, 9 / 255, 91 / 255);
const WHITE = rgb(1, 1, 1);
const MUTED = rgb(0.35, 0.35, 0.35);
const ROW = rgb(244 / 255, 246 / 255, 251 / 255);
const ROW_ALT = rgb(232 / 255, 235 / 255, 246 / 255);
const HEADER = rgb(214 / 255, 220 / 255, 242 / 255);
const PAGE_W = 595.28;
const PAGE_H = 841.89;

function pdfText(value: string) {
  return value
    .replace(/\u20B5/g, "GH\u00A2")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\u0000-\u00FF]/g, "");
}

function money(amount: number) {
  const sign = amount < 0 ? "-" : "";
  const [whole, fraction] = Math.abs(amount).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}GH\u00A2 ${grouped}.${fraction}`;
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = pdfText(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next;
      continue;
    }
    if (current) lines.push(current);
    current = word;
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

async function pngBytes(url: string) {
  const response = await fetch(url);
  if (!response.ok) return null;
  return new Uint8Array(await response.arrayBuffer());
}

function drawPair(
  page: PDFPage,
  bold: PDFFont,
  font: PDFFont,
  label: string,
  value: string,
  x: number,
  y: number,
) {
  page.drawText(pdfText(label), { x, y, size: 9, font: bold, color: rgb(0, 0, 0) });
  page.drawText(pdfText(value || "—"), { x: x + 78, y, size: 9, font, color: rgb(0, 0, 0) });
}

export async function receiptToPdfBlob(data: ReceiptPreviewData) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([PAGE_W, PAGE_H]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const margin = 40;

  const logoBytes = await pngBytes("/skytech-lockup-clear.png");
  if (logoBytes) {
    const logo = await doc.embedPng(logoBytes);
    const height = 46;
    const width = (logo.width / logo.height) * height;
    page.drawImage(logo, { x: margin, y: PAGE_H - 78, width, height });
    page.drawText(pdfText(data.tagline || "Software's & Technology Systems"), {
      x: margin + width * 0.31,
      y: PAGE_H - 86,
      size: 8,
      font,
      color: NAVY,
    });
  }

  const barY = PAGE_H - 118;
  page.drawRectangle({ x: 0, y: barY, width: 392, height: 22, color: NAVY });
  page.drawText("RECEIPT", { x: 404, y: barY + 5, size: 18, font, color: NAVY });
  page.drawRectangle({ x: 500, y: barY, width: PAGE_W - 500, height: 22, color: NAVY });

  let y = barY - 28;
  page.drawText("Receipt to:", { x: margin, y, size: 10, font: bold, color: rgb(0, 0, 0) });
  drawPair(page, bold, font, "Receipt ID", data.receiptNo || "—", 330, y);
  y -= 14;
  page.drawText(pdfText(data.recipientName || "Client"), {
    x: margin,
    y,
    size: 10,
    font: bold,
    color: rgb(0, 0, 0),
  });
  drawPair(page, bold, font, "Payment Ref:", data.paymentRef || "—", 330, y);
  y -= 14;
  const addressLines = pdfText(data.recipientAddress || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);
  drawPair(page, bold, font, "Date", data.transactionDate || "—", 330, y);
  for (const line of addressLines) {
    page.drawText(line, { x: margin, y, size: 9, font, color: MUTED });
    y -= 12;
  }
  if (!addressLines.length) y -= 8;

  y -= 16;
  const tableX = margin;
  const tableW = PAGE_W - margin * 2;
  const cols = [28, 250, 80, 40, tableW - 398];
  const headers = ["SL.", "Item Description", "Price", "Qty.", "Total"];
  const headerH = 22;
  page.drawRectangle({
    x: tableX,
    y: y - headerH + 6,
    width: tableW,
    height: headerH,
    color: HEADER,
    borderColor: NAVY,
    borderWidth: 0.8,
  });
  let colX = tableX + 6;
  headers.forEach((label, index) => {
    page.drawText(label, { x: colX, y: y - 8, size: 9, font: bold, color: NAVY });
    colX += cols[index];
  });
  y -= headerH;

  const rows = data.items.length ? data.items : [{ service: "Service", qty: 1, cost: data.total }];
  rows.slice(0, 8).forEach((item, index) => {
    const description = [item.service || "Service", item.description].filter(Boolean).join(" — ");
    const lines = wrap(description, font, 9, cols[1] - 10);
    const rowH = Math.max(22, lines.length * 11 + 8);
    page.drawRectangle({
      x: tableX,
      y: y - rowH + 6,
      width: tableW,
      height: rowH,
      color: index % 2 === 1 ? ROW_ALT : ROW,
      borderColor: NAVY,
      borderWidth: 0.4,
    });
    const textY = y - 8;
    page.drawText(String(index + 1), { x: tableX + 6, y: textY, size: 9, font, color: rgb(0, 0, 0) });
    lines.forEach((line, lineIndex) => {
      page.drawText(line, {
        x: tableX + 6 + cols[0],
        y: textY - lineIndex * 11,
        size: 9,
        font,
        color: rgb(0, 0, 0),
      });
    });
    page.drawText(money(item.cost), { x: tableX + 6 + cols[0] + cols[1], y: textY, size: 9, font, color: rgb(0, 0, 0) });
    page.drawText(String(item.qty), { x: tableX + 6 + cols[0] + cols[1] + cols[2], y: textY, size: 9, font, color: rgb(0, 0, 0) });
    const totalLabel = money(item.cost * item.qty);
    page.drawText(totalLabel, {
      x: tableX + tableW - 8 - bold.widthOfTextAtSize(totalLabel, 9),
      y: textY,
      size: 9,
      font,
      color: rgb(0, 0, 0),
    });
    y -= rowH;
  });

  y -= 18;
  const totalsX = 360;
  const drawTotal = (label: string, value: string, filled = false) => {
    if (filled) {
      page.drawRectangle({ x: totalsX - 8, y: y - 4, width: PAGE_W - margin - totalsX + 8, height: 18, color: NAVY });
    }
    page.drawText(label, { x: totalsX, y, size: 10, font: filled ? bold : font, color: filled ? WHITE : rgb(0, 0, 0) });
    page.drawText(value, {
      x: PAGE_W - margin - font.widthOfTextAtSize(value, 10),
      y,
      size: 10,
      font: filled ? bold : font,
      color: filled ? WHITE : rgb(0, 0, 0),
    });
    y -= filled ? 22 : 14;
  };
  drawTotal("Sub Total:", money(data.subtotal));
  drawTotal("Tax:", `${(data.taxRatePercent ?? 0).toFixed(2)}%`);
  drawTotal("Total:", money(data.total), true);

  page.drawText("THANK YOU", {
    x: (PAGE_W - bold.widthOfTextAtSize("THANK YOU", 42)) / 2,
    y: 250,
    size: 42,
    font: bold,
    color: NAVY,
    opacity: 0.1,
  });

  const payY = 150;
  page.drawText("Payment info:", { x: margin, y: payY, size: 11, font: bold, color: rgb(0, 0, 0) });
  page.drawText("Merchant No: ", { x: margin, y: payY - 16, size: 10, font, color: MUTED });
  page.drawText("3182364624", { x: margin + font.widthOfTextAtSize("Merchant No: ", 10), y: payY - 16, size: 10, font: bold, color: rgb(0, 0, 0) });
  page.drawText("Account Name: ", { x: margin, y: payY - 30, size: 10, font, color: MUTED });
  page.drawText("BRICSKY TECH", { x: margin + font.widthOfTextAtSize("Account Name: ", 10), y: payY - 30, size: 10, font: bold, color: rgb(0, 0, 0) });

  const signatureBytes = await pngBytes("/assets/daniel-k-agblo-signature.png");
  if (signatureBytes) {
    const signature = await doc.embedPng(signatureBytes);
    const height = 62;
    const width = Math.min(210, (signature.width / signature.height) * height);
    page.drawImage(signature, { x: PAGE_W - margin - width, y: payY - 42, width, height });
  }

  page.drawRectangle({ x: 0, y: 72, width: PAGE_W, height: 4, color: NAVY });
  const contact = [data.phone, data.address, data.email].filter(Boolean).join("  |  ");
  const contactSize = 9;
  page.drawText(pdfText(contact), {
    x: (PAGE_W - font.widthOfTextAtSize(pdfText(contact), contactSize)) / 2,
    y: 52,
    size: contactSize,
    font,
    color: MUTED,
  });

  const saved = await doc.save();
  const copy = new Uint8Array(saved.byteLength);
  copy.set(saved);
  return new Blob([copy], { type: "application/pdf" });
}

export async function downloadReceiptPDF(data: ReceiptPreviewData, filename: string) {
  const blob = await receiptToPdfBlob(data);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function openReceiptPdf(data: ReceiptPreviewData) {
  const blob = await receiptToPdfBlob(data);
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
}
