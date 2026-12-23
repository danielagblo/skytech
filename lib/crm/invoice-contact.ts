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

export function clientWhatsAppUrl(phone?: string | null, text?: string) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `233${digits.slice(1)}`;
  if (digits.length < 9) return "";
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
