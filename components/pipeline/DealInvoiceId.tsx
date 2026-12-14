"use client";

import { useInvoices } from "@/hooks/useInvoices";

export function DealInvoiceId({ dealId }: { dealId: string }) {
  const invoices = useInvoices({ dealId, size: 5 });
  const number = invoices.data?.content?.find((item) => item.invoiceNumber)?.invoiceNumber;
  if (!number) return null;
  return (
    <p className="text-xs font-semibold text-[#04095B]">
      Invoice ID {number}
    </p>
  );
}
