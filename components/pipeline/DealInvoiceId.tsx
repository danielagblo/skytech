"use client";

import { useInvoices } from "@/hooks/useInvoices";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DealInvoiceId({ dealId }: { dealId: string }) {
  const invoices = useInvoices({ dealId, size: 5 });
  const number = invoices.data?.content?.find((item) => item.invoiceNumber)?.invoiceNumber ?? "";
  return (
    <div>
      <Label>Invoice number</Label>
      <Input
        value={number}
        readOnly
        disabled
        tabIndex={-1}
        aria-readonly="true"
        className="disabled:opacity-100"
      />
    </div>
  );
}
