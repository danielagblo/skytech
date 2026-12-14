import type { Metadata } from "next";
import {
  ReceiptWorkspace,
  type ReceiptIssuerSettings,
} from "@/components/settings/receipts/ReceiptWorkspace";

export const metadata: Metadata = { title: "Receipts" };

const issuer: ReceiptIssuerSettings = {
  name: process.env.INVOICE_ISSUER_NAME ?? "Skytech Ghana",
  email: process.env.INVOICE_ISSUER_EMAIL ?? "Sales@skytechghana.com",
  phone: process.env.INVOICE_ISSUER_PHONE ?? "0538311626",
  address: process.env.INVOICE_ISSUER_ADDRESS ?? "Spintex Road, Dnor Plaza",
};

export default function ReceiptsPage() {
  return <ReceiptWorkspace issuer={issuer} />;
}
