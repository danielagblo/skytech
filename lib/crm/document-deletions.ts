import { crmExecute, crmQuery, newId, type MysqlRow } from "@/lib/crm/db";

export async function ensureDocumentDeletions() {
  await crmExecute(`
    CREATE TABLE IF NOT EXISTS document_deletions (
      id VARCHAR(36) PRIMARY KEY,
      kind VARCHAR(20) NOT NULL,
      deal_id VARCHAR(36),
      deal_log_id VARCHAR(36),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      KEY idx_document_deletion_invoice (kind, deal_id),
      UNIQUE KEY uniq_document_deletion_log (deal_log_id)
    )
  `);
}

export async function invoiceWasDeleted(dealId: string) {
  await ensureDocumentDeletions();
  const rows = await crmQuery<MysqlRow>(
    "SELECT id FROM document_deletions WHERE kind = 'INVOICE' AND deal_id = ? LIMIT 1",
    [dealId],
  );
  return rows.length > 0;
}

export async function rememberInvoiceDeletion(dealId: string) {
  await ensureDocumentDeletions();
  if (await invoiceWasDeleted(dealId)) return;
  await crmExecute(
    "INSERT INTO document_deletions (id, kind, deal_id, deal_log_id) VALUES (?, 'INVOICE', ?, NULL)",
    [newId(), dealId],
  );
}

export async function receiptWasDeleted(dealLogId: string) {
  await ensureDocumentDeletions();
  const rows = await crmQuery<MysqlRow>(
    "SELECT id FROM document_deletions WHERE deal_log_id = ? LIMIT 1",
    [dealLogId],
  );
  return rows.length > 0;
}

export async function rememberReceiptDeletion(dealId: string | null, dealLogId: string) {
  await ensureDocumentDeletions();
  if (await receiptWasDeleted(dealLogId)) return;
  await crmExecute(
    "INSERT INTO document_deletions (id, kind, deal_id, deal_log_id) VALUES (?, 'RECEIPT', ?, ?)",
    [newId(), dealId, dealLogId],
  );
}
