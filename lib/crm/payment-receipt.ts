import { format } from "date-fns";
import { invoiceOfferFromContext } from "@/lib/crm/invoice-offers";
import {
  ensureDocumentDeletions,
  receiptWasDeleted,
  rememberReceiptDeletion,
} from "@/lib/crm/document-deletions";
import { crmExecute, crmQuery, newId, type MysqlRow } from "@/lib/crm/db";

export interface StoredReceiptItem {
  service: string;
  description?: string;
  qty: number;
  cost: number;
}

export interface StoredReceipt {
  id: string;
  dealId: string | null;
  dealLogId: string;
  invoiceNumber: string | null;
  transactionId: string;
  amount: number;
  recipientName: string;
  recipientAddress: string | null;
  paymentLabel: string | null;
  items: StoredReceiptItem[];
  paidAt: string;
  createdAt: string;
  invoiceTotal: number | null;
  arrears: number | null;
}

async function ensureReceiptTable() {
  await crmExecute(`
    CREATE TABLE IF NOT EXISTS payment_receipts (
      id VARCHAR(36) PRIMARY KEY,
      company_id VARCHAR(36),
      deal_id VARCHAR(36),
      deal_log_id VARCHAR(36) NOT NULL,
      invoice_number VARCHAR(100),
      transaction_id VARCHAR(100),
      amount DECIMAL(15,2) NOT NULL DEFAULT 0,
      recipient_name VARCHAR(255),
      recipient_address TEXT,
      payment_label VARCHAR(255),
      items_json TEXT,
      paid_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_payment_receipt_log (deal_log_id)
    )
  `);
}

function parseItems(value: unknown): StoredReceiptItem[] {
  if (Array.isArray(value)) return value as StoredReceiptItem[];
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function formatReceipt(row: MysqlRow): StoredReceipt {
  return {
    id: String(row.id),
    dealId: row.deal_id ? String(row.deal_id) : null,
    dealLogId: String(row.deal_log_id),
    invoiceNumber: row.invoice_number || null,
    transactionId: row.transaction_id || "—",
    amount: Number(row.amount || 0),
    recipientName: row.recipient_name || "Client",
    recipientAddress: row.recipient_address || null,
    paymentLabel: row.payment_label || null,
    items: parseItems(row.items_json),
    paidAt: row.paid_at ? new Date(row.paid_at).toISOString() : new Date().toISOString(),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    invoiceTotal: null,
    arrears: null,
  };
}

function moneyRound(value: number) {
  return Math.round(value * 100) / 100;
}

async function applyArrears(receipts: StoredReceipt[]) {
  const dealIds = receipts
    .map((receipt) => receipt.dealId)
    .filter((id): id is string => Boolean(id));
  if (!dealIds.length) return receipts;
  const seen: Record<string, true> = {};
  const uniqueIds: string[] = [];
  for (const id of dealIds) {
    if (seen[id]) continue;
    seen[id] = true;
    uniqueIds.push(id);
  }
  const marks = uniqueIds.map(() => "?").join(", ");
  const invoices = await crmQuery<MysqlRow>(
    `SELECT deal_id, total, created_at FROM invoices WHERE deal_id IN (${marks}) ORDER BY created_at ASC`,
    uniqueIds,
  );
  const deals = await crmQuery<MysqlRow>(
    `SELECT id, contract_value FROM deals WHERE id IN (${marks})`,
    uniqueIds,
  );
  const agreed = new Map<string, number>();
  for (const invoice of invoices) {
    const dealId = String(invoice.deal_id);
    if (agreed.has(dealId)) continue;
    const total = Number(invoice.total || 0);
    if (total > 0) agreed.set(dealId, total);
  }
  for (const deal of deals) {
    const dealId = String(deal.id);
    if (agreed.has(dealId)) continue;
    const value = Number(deal.contract_value || 0);
    if (value > 0) agreed.set(dealId, value);
  }
  const byDeal: Record<string, StoredReceipt[]> = {};
  for (const receipt of receipts) {
    if (!receipt.dealId) continue;
    const list = byDeal[receipt.dealId] ?? [];
    list.push(receipt);
    byDeal[receipt.dealId] = list;
  }
  const dealKeys = Object.keys(byDeal);
  for (const dealId of dealKeys) {
    const list = byDeal[dealId];
    const full = agreed.get(dealId) ?? 0;
    const ordered = list.slice().sort((a, b) => {
      const paid = new Date(a.paidAt).getTime() - new Date(b.paidAt).getTime();
      if (paid !== 0) return paid;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    let running = 0;
    for (const receipt of ordered) {
      running += Number(receipt.amount) || 0;
      const balance = moneyRound(full - running);
      receipt.invoiceTotal = full > 0 ? moneyRound(full) : null;
      receipt.arrears = full > 0 && balance >= 1 ? balance : null;
    }
  }
  return receipts;
}

function receiptItems(
  deal: MysqlRow | undefined,
  lead: MysqlRow | undefined,
  amount: number,
  paymentLabel: string,
): StoredReceiptItem[] {
  const offer = invoiceOfferFromContext(
    `${deal?.title || ""} ${lead?.service || ""} ${lead?.description || ""}`,
    Number(deal?.contract_value || 0),
  );
  const paid = Number(amount) || 0;
  if (offer && Math.abs(offer.total - paid) < 1) {
    return offer.items.map((item) => ({
      service: item.description,
      description: [offer.name, "subLines" in item ? item.subLines?.join(" · ") : ""]
        .filter(Boolean)
        .join(" · "),
      qty: 1,
      cost: item.unitPrice,
    }));
  }
  return [
    {
      service: offer?.name ?? String(deal?.title || "Service"),
      description: offer
        ? `${paymentLabel}. ${offer.items.map((item) => item.description).join(", ")}`
        : paymentLabel,
      qty: 1,
      cost: paid,
    },
  ];
}

const RECEIPT_STAGES = new Set(["PAYMENT", "CLIENT_RETENTION"]);

export async function syncDealPaymentReceipts(dealId: string) {
  await ensureReceiptTable();
  const deals = await crmQuery<MysqlRow>(
    "SELECT stage FROM deals WHERE id = ? AND deleted_at IS NULL LIMIT 1",
    [dealId],
  );
  if (!RECEIPT_STAGES.has(String(deals[0]?.stage || ""))) return;
  const missing = await crmQuery<MysqlRow>(
    `SELECT dl.id FROM deal_logs dl
     LEFT JOIN payment_receipts pr ON pr.deal_log_id = dl.id
     WHERE dl.deal_id = ? AND dl.amount_paid > 0 AND pr.id IS NULL`,
    [dealId],
  );
  for (const row of missing) {
    await recordPaymentReceipt(String(row.id));
  }
}

export async function recordPaymentReceipt(logId: string, paidAt?: Date | string | null) {
  await ensureReceiptTable();
  const existing = await crmQuery<MysqlRow>(
    "SELECT * FROM payment_receipts WHERE deal_log_id = ? LIMIT 1",
    [logId],
  );
  if (existing.length) return formatReceipt(existing[0]);
  if (await receiptWasDeleted(logId)) return null;

  const logs = await crmQuery<MysqlRow>("SELECT * FROM deal_logs WHERE id = ? LIMIT 1", [logId]);
  const log = logs[0];
  if (!log || !(Number(log.amount_paid) > 0)) return null;

  const deals = log.deal_id
    ? await crmQuery<MysqlRow>("SELECT * FROM deals WHERE id = ? LIMIT 1", [log.deal_id])
    : [];
  const deal = deals[0];
  if (!RECEIPT_STAGES.has(String(deal?.stage || ""))) return null;
  const leads = deal?.lead_id
    ? await crmQuery<MysqlRow>("SELECT * FROM leads WHERE id = ? LIMIT 1", [deal.lead_id])
    : [];
  const lead = leads[0];
  const invoices = log.deal_id
    ? await crmQuery<MysqlRow>(
        "SELECT invoice_number FROM invoices WHERE deal_id = ? ORDER BY created_at ASC LIMIT 1",
        [log.deal_id],
      )
    : [];
  const invoiceNumber =
    String(log.invoice_number || invoices[0]?.invoice_number || "").trim() || null;
  if (invoiceNumber && !log.invoice_number) {
    await crmExecute("UPDATE deal_logs SET invoice_number = ? WHERE id = ?", [invoiceNumber, logId]);
  }

  const paymentLabel = String(log.body || "Payment")
    .replace(/ payment recorded\.?$/i, "")
    .replaceAll("_", " ");
  const name = [lead?.first_name, lead?.last_name].filter(Boolean).join(" ").trim();
  const items = receiptItems(deal, lead, Number(log.amount_paid), paymentLabel);
  const id = newId();
  const when = paidAt ? new Date(paidAt) : log.created_at ? new Date(log.created_at) : new Date();

  try {
    await crmExecute(
      `INSERT INTO payment_receipts (
        id, company_id, deal_id, deal_log_id, invoice_number, transaction_id, amount,
        recipient_name, recipient_address, payment_label, items_json, paid_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        log.company_id || null,
        log.deal_id || null,
        logId,
        invoiceNumber,
        log.receipt_number || null,
        Number(log.amount_paid),
        name || lead?.company_name || deal?.title || "Client",
        [lead?.company_name, lead?.address, lead?.email].filter(Boolean).join("\n") || null,
        paymentLabel,
        JSON.stringify(items),
        Number.isNaN(when.getTime()) ? new Date() : when,
      ],
    );
  } catch {
    const again = await crmQuery<MysqlRow>(
      "SELECT * FROM payment_receipts WHERE deal_log_id = ? LIMIT 1",
      [logId],
    );
    return again[0] ? formatReceipt(again[0]) : null;
  }

  const saved = await crmQuery<MysqlRow>("SELECT * FROM payment_receipts WHERE id = ? LIMIT 1", [id]);
  return saved[0] ? formatReceipt(saved[0]) : null;
}

export async function deleteReceiptsForInvoice(invoiceNumber: string, dealId: string | null) {
  await ensureReceiptTable();
  const receipts = await crmQuery<MysqlRow>(
    `SELECT id, deal_id, deal_log_id FROM payment_receipts
     WHERE invoice_number = ? OR (? IS NOT NULL AND deal_id = ?)`,
    [invoiceNumber, dealId, dealId],
  );
  for (const receipt of receipts) {
    if (!receipt.deal_log_id) continue;
    await rememberReceiptDeletion(
      receipt.deal_id ? String(receipt.deal_id) : dealId,
      String(receipt.deal_log_id),
    );
  }
  if (invoiceNumber || dealId) {
    await crmExecute(
      "DELETE FROM payment_receipts WHERE invoice_number = ? OR (? IS NOT NULL AND deal_id = ?)",
      [invoiceNumber, dealId, dealId],
    );
  }
}

export async function deletePaymentReceipt(receiptId: string) {
  await ensureReceiptTable();
  const rows = await crmQuery<MysqlRow>(
    "SELECT * FROM payment_receipts WHERE id = ? LIMIT 1",
    [receiptId],
  );
  const row = rows[0];
  if (!row) return false;
  if (row.deal_log_id) {
    await rememberReceiptDeletion(
      row.deal_id ? String(row.deal_id) : null,
      String(row.deal_log_id),
    );
  }
  await crmExecute("DELETE FROM payment_receipts WHERE id = ?", [receiptId]);
  return true;
}

export async function listPaymentReceipts() {
  await ensureReceiptTable();
  await ensureDocumentDeletions();
  const missing = await crmQuery<MysqlRow>(
    `SELECT dl.id FROM deal_logs dl
     LEFT JOIN payment_receipts pr ON pr.deal_log_id = dl.id
     INNER JOIN deals d ON d.id = dl.deal_id AND d.deleted_at IS NULL
     LEFT JOIN document_deletions dd ON dd.deal_log_id = dl.id
     WHERE dl.amount_paid > 0 AND pr.id IS NULL AND dd.id IS NULL
       AND d.stage IN ('PAYMENT', 'CLIENT_RETENTION')
     ORDER BY dl.created_at ASC`,
  );
  for (const row of missing) {
    await recordPaymentReceipt(String(row.id));
  }
  const rows = await crmQuery<MysqlRow>(
    "SELECT * FROM payment_receipts ORDER BY paid_at DESC, created_at DESC",
  );
  return applyArrears(rows.map(formatReceipt));
}

export function receiptDateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, "MMMM d, yyyy");
}
