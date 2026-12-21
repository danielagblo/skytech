export function invoiceContact(
  email?: string | null,
  phone?: string | null,
  whatsapp?: string | null,
  phone2?: string | null,
) {
  const mail = email?.trim();
  if (mail) return mail;
  return phone?.trim() || whatsapp?.trim() || phone2?.trim() || "";
}
