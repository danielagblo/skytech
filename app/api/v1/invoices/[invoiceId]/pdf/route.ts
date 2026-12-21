import { readFile } from "fs/promises";
import path from "path";
import { NextRequest } from "next/server";
import { getAuthUser, apiError } from "@/lib/crm/auth";
import { crmQuery, initCrmSchema, MysqlRow } from "@/lib/crm/db";
import { readSubLines } from "@/lib/crm/formatters";
import { invoiceContact } from "@/lib/crm/invoice-contact";
import { buildSkytechDocumentPdf, pdfMoney } from "@/lib/crm/skytech-document-pdf";
import { format } from "date-fns";
import { createdOn, validFor14Days } from "@/lib/crm/invoice-dates";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const { invoiceId } = await params;
    await initCrmSchema();

    const rows = await crmQuery<MysqlRow>("SELECT * FROM invoices WHERE id = ? LIMIT 1", [invoiceId]);
    if (!rows.length) return apiError("Invoice not found", 404);

    const invoice = rows[0];
    const items = await crmQuery<MysqlRow>(
      "SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY position ASC, created_at ASC",
      [invoiceId]
    );
    const deals = invoice.deal_id
      ? await crmQuery<MysqlRow>("SELECT lead_id FROM deals WHERE id = ? LIMIT 1", [invoice.deal_id])
      : [];
    const leads = deals[0]?.lead_id
      ? await crmQuery<MysqlRow>("SELECT email, phone_1, phone_2, whatsapp FROM leads WHERE id = ? LIMIT 1", [deals[0].lead_id])
      : [];
    const lead = leads[0];
    const contact = invoiceContact(
      invoice.recipient_email || lead?.email,
      lead?.phone_1,
      lead?.whatsapp,
      lead?.phone_2,
    );

    const logoPng = await readFile(path.join(process.cwd(), "public", "skytech-lockup-clear.png"));
    const signaturePng = await readFile(
      path.join(process.cwd(), "public", "assets", "daniel-k-agblo-signature.png"),
    );
    const created = createdOn(invoice.created_at);
    const due = validFor14Days(created);
    const subtotal = Number(invoice.subtotal || 0);
    const taxRate = Number(invoice.tax_rate || 0);
    const discount = Number(invoice.discount_amount || 0);
    const total = Number(invoice.total || 0);
    const paid = Number(invoice.amount_paid || 0);
    const pdfBytes = await buildSkytechDocumentPdf({
      title: "INVOICE",
      tagline: "Software's & Technology Systems",
      logoPng: new Uint8Array(logoPng),
      signaturePng: new Uint8Array(signaturePng),
      recipientLabel: "Invoice to:",
      recipientName: String(invoice.recipient_name || "Client"),
      recipientLines: [invoice.recipient_company, contact, invoice.recipient_address]
        .filter(Boolean)
        .map((line) => String(line)),
      meta: [
        { label: "Invoice#", value: String(invoice.invoice_number || `INV-${String(invoice.id).slice(0, 8)}`) },
        { label: "Date", value: format(created, "do MMMM yyyy") },
        { label: "Due Date", value: format(due, "do MMMM yyyy") },
      ],
      items: items.map((item) => ({
        description: String(item.description || "Item"),
        details: readSubLines(item.sub_lines),
        price: Number(item.unit_price || 0),
        qty: Number(item.quantity || 0),
      })),
      totals: [
        { label: "Sub Total:", value: pdfMoney(subtotal) },
        ...(discount > 0 ? [{ label: "Discounted by:", value: `- ${pdfMoney(discount)}` }] : []),
        { label: "Tax:", value: `${taxRate.toFixed(2)}%` },
        ...(paid > 0
          ? [
              { label: "Amount Paid:", value: pdfMoney(paid) },
              { label: "Balance Due:", value: pdfMoney(Math.max(total - paid, 0)) },
            ]
          : []),
        { label: "Total:", value: pdfMoney(total), bar: true },
      ],
      footnote: "Pay 50% upfront.",
      notes: invoice.notes ? String(invoice.notes) : undefined,
      paymentLines: [
        { label: "Merchant No:", value: "3182364624" },
        { label: "Account Name:", value: "BRICSKY TECH" },
      ],
      footer: ["0538311626", "Spintex Road, Dnor Plaza", "Sales@skytechghana.com"].join("  |  "),
    });
    const pdfBuffer = Buffer.from(pdfBytes);
    const invNumber = invoice.invoice_number || `INV-${String(invoice.id).slice(0, 8)}`;

    return new Response(pdfBuffer as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invNumber}.pdf"`,
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch (error: any) {
    return apiError(error.message, 500);
  }
}
