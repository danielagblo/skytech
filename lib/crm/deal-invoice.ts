import { createdOn, formatCalendarDay, validFor14Days } from "@/lib/crm/invoice-dates";
import { invoiceContact } from "@/lib/crm/invoice-contact";
import { invoiceOfferById, invoiceOfferFromContext, type InvoiceOffer } from "@/lib/crm/invoice-offers";
import { invoiceWasDeleted } from "@/lib/crm/document-deletions";
import { crmExecute, crmQuery, newId, type MysqlRow } from "@/lib/crm/db";

const SETTLEMENT_STAGES = new Set(["SETTLEMENT", "PAYMENT", "CLIENT_RETENTION"]);

function money(value: number) {
  return Math.round(value * 100) / 100;
}

function lineDetails(item: InvoiceOffer["items"][number]) {
  return "subLines" in item && Array.isArray(item.subLines) ? item.subLines.filter(Boolean) : [];
}

function pricedFromOffer(offer: InvoiceOffer, agreed: number) {
  const subtotal = money(offer.total);
  const discount = agreed + 0.009 < subtotal ? money(subtotal - agreed) : 0;
  return {
    lines: offer.items.map((item) => ({
      description: item.description,
      quantity: 1,
      unitPrice: item.unitPrice,
      subLines: lineDetails(item),
    })),
    subtotal,
    discount,
    total: money(subtotal - discount),
  };
}

function invoiceCode(dealId: string) {
  const compact = dealId.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
  return `INV-${compact || Date.now().toString().slice(-6)}`;
}

async function insertInvoiceItem(
  companyId: string | null,
  invoiceId: string,
  description: string,
  quantity: number,
  unitPrice: number,
  position: number,
  subLines: string[] = [],
) {
  const itemId = newId();
  const amount = unitPrice * quantity;
  const details = JSON.stringify(subLines.filter(Boolean));
  try {
    await crmExecute(
      `INSERT INTO invoice_items (id, company_id, invoice_id, description, quantity, unit_price, amount, position, sub_lines)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [itemId, companyId, invoiceId, description, quantity, unitPrice, amount, position, details],
    );
  } catch {
    try {
      await crmExecute(
        `INSERT INTO invoice_items (id, company_id, invoice_id, description, quantity, unit_price, amount, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [itemId, companyId, invoiceId, description, quantity, unitPrice, amount, position],
      );
    } catch {
      await crmExecute(
        `INSERT INTO invoice_items (id, invoice_id, description, quantity, unit_price, total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [itemId, invoiceId, description, quantity, unitPrice, amount],
      );
    }
  }
}

async function carryInvoiceNumber(dealId: string, invoiceNumber: string) {
  await crmExecute(
    `UPDATE deal_logs
     SET invoice_number = ?
     WHERE deal_id = ? AND log_type = 'SETTLEMENT'
       AND (invoice_number IS NULL OR invoice_number = '')`,
    [invoiceNumber, dealId],
  );
}

export async function ensureSettlementInvoice(input: {
  dealId: string;
  companyId?: string | null;
  userId: string;
  agreedAmount?: number;
  offerId?: string;
  requireSettlementStage?: boolean;
}) {
  const deals = await crmQuery<MysqlRow>(
    "SELECT * FROM deals WHERE id = ? AND deleted_at IS NULL LIMIT 1",
    [input.dealId],
  );
  if (!deals.length) return null;
  if (await invoiceWasDeleted(input.dealId)) return null;
  const deal = deals[0];
  const amount = Number(input.agreedAmount ?? deal.contract_value ?? 0);
  const stageOk =
    input.requireSettlementStage === false ||
    SETTLEMENT_STAGES.has(String(deal.stage || ""));
  if (!stageOk || !(amount > 0)) return null;

  const existing = await crmQuery<MysqlRow>(
    "SELECT * FROM invoices WHERE deal_id = ? ORDER BY created_at ASC LIMIT 1",
    [input.dealId],
  );
  const selectedOffer = input.offerId ? invoiceOfferById(input.offerId) : null;
  if (existing[0]?.invoice_number && !selectedOffer) {
    const current = String(existing[0].invoice_number);
    await carryInvoiceNumber(input.dealId, current);
    return current;
  }

  const leads = deal.lead_id
    ? await crmQuery<MysqlRow>("SELECT * FROM leads WHERE id = ? LIMIT 1", [deal.lead_id])
    : [];
  const lead = leads[0];
  const recipientName =
    [lead?.first_name, lead?.last_name].filter(Boolean).join(" ").trim() ||
    String(lead?.company_name || deal.title || "Client");
  const offer =
    selectedOffer ??
    invoiceOfferFromContext(
      `${deal.title || ""} ${lead?.service || ""} ${lead?.description || ""}`,
      amount,
    );
  const priced = offer
    ? pricedFromOffer(offer, amount)
    : {
        lines: [{ description: String(deal.title || "Service"), quantity: 1, unitPrice: amount, subLines: [] as string[] }],
        subtotal: money(amount),
        discount: 0,
        total: money(amount),
      };
  const lines = priced.lines;
  const subtotal = priced.subtotal;
  const discount = priced.discount;
  const total = priced.total;
  const invoiceId = existing[0]?.id ? String(existing[0].id) : newId();
  let invoiceNumber = invoiceCode(input.dealId);
  const taken = await crmQuery<MysqlRow>(
    "SELECT id FROM invoices WHERE invoice_number = ? LIMIT 1",
    [invoiceNumber],
  );
  if (taken.length) {
    invoiceNumber = `${invoiceNumber}-${input.dealId.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase()}`;
  }
  const issueDate = formatCalendarDay(createdOn(new Date()));
  const dueDate = formatCalendarDay(validFor14Days(createdOn(new Date())));

  if (!existing.length) {
    await crmExecute(
      `INSERT INTO invoices (
        id, company_id, deal_id, created_by, invoice_number, status,
        recipient_name, recipient_company, recipient_email, recipient_address,
        issue_date, due_date, currency, subtotal, tax_rate, tax_amount, discount_amount,
        total, amount_paid, balance_due, terms
      ) VALUES (?, ?, ?, ?, ?, 'DRAFT', ?, ?, ?, ?, ?, ?, 'GHS', ?, 0, 0, ?, ?, 0, ?, ?)`,
      [
        invoiceId,
        input.companyId || deal.company_id || null,
        input.dealId,
        input.userId,
        invoiceNumber,
        recipientName,
        lead?.company_name || null,
        invoiceContact(lead?.email, lead?.phone_1, lead?.whatsapp, lead?.phone_2) || null,
        lead?.address || null,
        issueDate,
        dueDate,
        subtotal,
        discount,
        total,
        total,
        "Payment is due within 14 days. 50% is to be paid upfront.",
      ],
    );
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      await insertInvoiceItem(
        input.companyId || deal.company_id || null,
        invoiceId,
        line.description,
        line.quantity,
        line.unitPrice,
        index,
        line.subLines,
      );
    }
  } else {
    const created = createdOn(existing[0].created_at);
    await crmExecute(
      `UPDATE invoices SET
        invoice_number = COALESCE(NULLIF(invoice_number, ''), ?),
        issue_date = COALESCE(issue_date, ?),
        due_date = COALESCE(due_date, ?),
        subtotal = ?,
        discount_amount = ?,
        total = ?,
        balance_due = GREATEST(0, ? - amount_paid),
        updated_at = NOW()
      WHERE id = ?`,
      [
        invoiceNumber,
        formatCalendarDay(created),
        formatCalendarDay(validFor14Days(created)),
        subtotal,
        discount,
        total,
        total,
        invoiceId,
      ],
    );
    await crmExecute("DELETE FROM invoice_items WHERE invoice_id = ?", [invoiceId]);
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      await insertInvoiceItem(
        input.companyId || deal.company_id || null,
        invoiceId,
        line.description,
        line.quantity,
        line.unitPrice,
        index,
        line.subLines,
      );
    }
  }

  await carryInvoiceNumber(input.dealId, invoiceNumber);
  return invoiceNumber;
}
