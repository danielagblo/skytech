import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

const NAVY = rgb(4 / 255, 9 / 255, 91 / 255);
const WHITE = rgb(1, 1, 1);
const MUTED = rgb(0.35, 0.35, 0.35);
const ROW = rgb(244 / 255, 246 / 255, 251 / 255);
const ROW_ALT = rgb(232 / 255, 235 / 255, 246 / 255);
const HEADER = rgb(214 / 255, 220 / 255, 242 / 255);
const PAGE_W = 595.28;
const PAGE_H = 841.89;

export interface SkytechPdfLine {
  description: string;
  detail?: string;
  details?: string[];
  price: number;
  qty: number;
}

export interface SkytechPdfDocument {
  title: "INVOICE" | "RECEIPT";
  tagline?: string;
  logoPng?: Uint8Array;
  signaturePng?: Uint8Array;
  recipientLabel: string;
  recipientName: string;
  recipientLines: string[];
  meta: Array<{ label: string; value: string }>;
  items: SkytechPdfLine[];
  totals: Array<{ label: string; value: string; bar?: boolean }>;
  footnote?: string;
  arrears?: { invoiceTotal: string; arrears: string } | null;
  notes?: string;
  paymentLines: Array<{ label: string; value: string }>;
  footer: string;
}

export function pdfMoney(amount: number) {
  const sign = amount < 0 ? "-" : "";
  const [whole, fraction] = Math.abs(amount).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}GH\u00A2 ${grouped}.${fraction}`;
}

function pdfText(value: string) {
  return value
    .replace(/\u20B5/g, "GH\u00A2")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\u0000-\u00FF]/g, "");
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

export async function buildSkytechDocumentPdf(data: SkytechPdfDocument) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([PAGE_W, PAGE_H]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const unit = PAGE_W / 100;
  const margin = 7 * unit;
  const body = 1.9 * unit;
  const line = body + 6;

  if (data.logoPng) {
    const logo = await doc.embedPng(data.logoPng);
    const height = 11 * unit;
    const width = (logo.width / logo.height) * height;
    page.drawImage(logo, { x: margin, y: PAGE_H - 18 - height, width, height });
    page.drawText(pdfText(data.tagline || "Software's & Technology Systems"), {
      x: margin + width * 0.31,
      y: PAGE_H - 22 - height,
      size: 2.15 * unit,
      font,
      color: NAVY,
    });
  }

  const barH = 3.9 * unit;
  const barY = PAGE_H - 36 - 11 * unit;
  const titleSize = 5.2 * unit;
  const titleWidth = font.widthOfTextAtSize(data.title, titleSize);
  const titleX = PAGE_W - margin - 0.09 * PAGE_W - titleWidth - 14;
  page.drawRectangle({ x: 0, y: barY, width: titleX - 10, height: barH, color: NAVY });
  page.drawText(data.title, {
    x: titleX,
    y: barY + (barH - titleSize) / 2 + 1,
    size: titleSize,
    font,
    color: NAVY,
  });
  page.drawRectangle({
    x: titleX + titleWidth + 12,
    y: barY,
    width: PAGE_W - (titleX + titleWidth + 12),
    height: barH,
    color: NAVY,
  });

  let y = barY - 28;
  const metaX = PAGE_W * 0.52;
  page.drawText(pdfText(data.recipientLabel), { x: margin, y, size: body, font: bold, color: rgb(0, 0, 0) });
  if (data.meta[0]) drawMeta(page, bold, font, data.meta[0], metaX, y, body);
  y -= line + 2;
  page.drawText(pdfText(data.recipientName || "Client"), {
    x: margin,
    y,
    size: body,
    font: bold,
    color: rgb(0, 0, 0),
  });
  if (data.meta[1]) drawMeta(page, bold, font, data.meta[1], metaX, y, body);
  y -= line;
  const address = data.recipientLines.map((lineText) => pdfText(lineText).trim()).filter(Boolean).slice(0, 4);
  data.meta.slice(2).forEach((row, index) => {
    drawMeta(page, bold, font, row, metaX, y - index * line, body);
  });
  if (address.length) {
    for (const lineText of address) {
      page.drawText(lineText, { x: margin, y, size: body - 1, font, color: MUTED });
      y -= line;
    }
  } else {
    y -= 6;
  }
  const metaBottom = y - Math.max(0, data.meta.length - 2) * line;
  y = Math.min(y, metaBottom) - 16;

  const tableX = margin;
  const tableW = PAGE_W - margin * 2;
  const tableFont = 1.7 * unit;
  const cols = [2.6 * tableFont, tableW - (2.6 + 8.2 + 3.4 + 8.2) * tableFont, 8.2 * tableFont, 3.4 * tableFont, 8.2 * tableFont];
  const headers = ["SL.", "Item Description", "Price", "Qty.", "Total"];
  const headerH = 2.4 * unit + 10;
  const tableTop = y + 6;
  page.drawRectangle({
    x: tableX,
    y: tableTop - headerH,
    width: tableW,
    height: headerH,
    color: HEADER,
  });
  let colX = tableX + 8;
  headers.forEach((label, index) => {
    const headerY = tableTop - headerH + (headerH - tableFont) / 2;
    if (index === headers.length - 1) {
      const width = bold.widthOfTextAtSize(label, tableFont);
      page.drawText(label, { x: tableX + tableW - 8 - width, y: headerY, size: tableFont, font: bold, color: NAVY });
    } else {
      page.drawText(label, { x: colX, y: headerY, size: tableFont, font: bold, color: NAVY });
    }
    colX += cols[index];
  });
  y = tableTop - headerH;

  const rows = data.items.length ? data.items : [{ description: "Service", price: 0, qty: 1 }];
  rows.slice(0, 6).forEach((item, index) => {
    const main = wrap(item.description || "Service", font, tableFont, cols[1] - 12);
    const listed = (item.details ?? []).map((line) => line.trim()).filter(Boolean);
    const extra = listed.length
      ? listed.flatMap((line) => wrap(`- ${line}`, font, tableFont - 1, cols[1] - 18))
      : item.detail
        ? wrap(item.detail, font, tableFont - 1, cols[1] - 18)
        : [];
    const rowH = Math.max(headerH, (main.length + extra.length) * (tableFont + 3) + 12);
    page.drawRectangle({
      x: tableX,
      y: y - rowH,
      width: tableW,
      height: rowH,
      color: index % 2 === 1 ? ROW_ALT : ROW,
    });
    const textY = y - tableFont - 4;
    page.drawText(String(index + 1), { x: tableX + 8, y: textY, size: tableFont, font, color: rgb(0, 0, 0) });
    main.forEach((lineText, lineIndex) => {
      page.drawText(lineText, {
        x: tableX + 8 + cols[0],
        y: textY - lineIndex * (tableFont + 3),
        size: tableFont,
        font,
        color: rgb(0, 0, 0),
      });
    });
    extra.forEach((lineText, lineIndex) => {
      page.drawText(lineText, {
        x: tableX + 16 + cols[0],
        y: textY - main.length * (tableFont + 3) - lineIndex * (tableFont + 2),
        size: tableFont - 1,
        font,
        color: MUTED,
      });
    });
    page.drawText(pdfMoney(item.price), {
      x: tableX + 8 + cols[0] + cols[1],
      y: textY,
      size: tableFont,
      font,
      color: rgb(0, 0, 0),
    });
    page.drawText(String(item.qty), {
      x: tableX + 8 + cols[0] + cols[1] + cols[2],
      y: textY,
      size: tableFont,
      font,
      color: rgb(0, 0, 0),
    });
    const totalLabel = pdfMoney(item.price * item.qty);
    page.drawText(totalLabel, {
      x: tableX + tableW - 8 - font.widthOfTextAtSize(totalLabel, tableFont),
      y: textY,
      size: tableFont,
      font,
      color: rgb(0, 0, 0),
    });
    y -= rowH;
  });

  const tableMin = rows.length <= 3 ? 28 * unit : headerH;
  const tableBottom = Math.min(y, tableTop - tableMin);
  page.drawRectangle({
    x: tableX,
    y: tableBottom,
    width: tableW,
    height: tableTop - tableBottom,
    borderColor: NAVY,
    borderWidth: 1.2,
  });
  y = tableBottom - 18;

  const totalsX = PAGE_W - margin - 210;
  for (const row of data.totals) {
    if (row.bar) {
      page.drawRectangle({
        x: totalsX - 8,
        y: y - 5,
        width: PAGE_W - margin - totalsX + 8,
        height: body + 10,
        color: NAVY,
      });
    }
    const used = row.bar ? bold : font;
    const color = row.bar ? WHITE : rgb(0, 0, 0);
    page.drawText(pdfText(row.label), { x: totalsX, y, size: body, font: used, color });
    page.drawText(pdfText(row.value), {
      x: PAGE_W - margin - used.widthOfTextAtSize(pdfText(row.value), body),
      y,
      size: body,
      font: used,
      color,
    });
    y -= row.bar ? body + 14 : line;
  }
  if (data.footnote) {
    page.drawText(pdfText(data.footnote), {
      x: PAGE_W - margin - bold.widthOfTextAtSize(pdfText(data.footnote), body),
      y,
      size: body,
      font: bold,
      color: rgb(0, 0, 0),
    });
    y -= line;
  }
  if (data.arrears) {
    const drawPlain = (label: string, value: string, strong: boolean) => {
      const used = strong ? bold : font;
      page.drawText(label, { x: totalsX, y, size: body, font: used, color: rgb(0, 0, 0) });
      page.drawText(pdfText(value), {
        x: PAGE_W - margin - used.widthOfTextAtSize(pdfText(value), body),
        y,
        size: body,
        font: used,
        color: rgb(0, 0, 0),
      });
      y -= line;
    };
    drawPlain("Invoice total:", data.arrears.invoiceTotal, false);
    drawPlain("Arrears:", data.arrears.arrears, true);
  }

  const paySize = 2.15 * unit;
  const signatureH = 15 * unit;
  const footerBarY = 58;
  const payTop = footerBarY + 28 + signatureH;
  const thanksSize = Math.min(10.5 * unit, Math.max(28, (y - payTop - 20) * 0.55));
  const thanksY = payTop + (y - payTop - thanksSize) / 2;
  if (thanksY > payTop + 8) {
    page.drawText("THANK YOU", {
      x: (PAGE_W - bold.widthOfTextAtSize("THANK YOU", thanksSize)) / 2,
      y: thanksY,
      size: thanksSize,
      font: bold,
      color: NAVY,
      opacity: 0.1,
    });
  }

  if (data.notes?.trim()) {
    page.drawText("Terms & Conditions", { x: margin, y: payTop + 36, size: body, font: bold, color: rgb(0, 0, 0) });
  }

  if (data.paymentLines.length) {
    page.drawText("Payment info:", { x: margin, y: payTop, size: paySize, font: bold, color: rgb(0, 0, 0) });
  }
  data.paymentLines.forEach((entry, index) => {
    const label = pdfText(entry.label.endsWith(":") ? `${entry.label} ` : `${entry.label}: `);
    const value = pdfText(entry.value);
    const lineY = payTop - (index + 1) * (paySize + 4);
    page.drawText(label, { x: margin, y: lineY, size: paySize, font, color: MUTED });
    page.drawText(value, {
      x: margin + font.widthOfTextAtSize(label, paySize),
      y: lineY,
      size: paySize,
      font: bold,
      color: rgb(0, 0, 0),
    });
  });

  if (data.signaturePng) {
    const signature = await doc.embedPng(data.signaturePng);
    const width = Math.min(PAGE_W * 0.42, (signature.width / signature.height) * signatureH);
    page.drawImage(signature, {
      x: PAGE_W - margin - width,
      y: footerBarY + 16,
      width,
      height: signatureH,
    });
  }

  page.drawRectangle({ x: 0, y: footerBarY, width: PAGE_W, height: 0.7 * unit, color: NAVY });
  const contact = pdfText(data.footer);
  const contactSize = 1.5 * unit;
  page.drawText(contact, {
    x: Math.max(margin, (PAGE_W - font.widthOfTextAtSize(contact, contactSize)) / 2),
    y: footerBarY - 18,
    size: contactSize,
    font,
    color: MUTED,
  });

  return doc.save();
}

function drawMeta(
  page: PDFPage,
  bold: PDFFont,
  font: PDFFont,
  row: { label: string; value: string },
  x: number,
  y: number,
  size: number,
) {
  const label = pdfText(row.label);
  page.drawText(label, { x, y, size, font: bold, color: rgb(0, 0, 0) });
  page.drawText(pdfText(row.value || "—"), {
    x: x + bold.widthOfTextAtSize(label, size) + 10,
    y,
    size,
    font,
    color: rgb(0, 0, 0),
  });
}
