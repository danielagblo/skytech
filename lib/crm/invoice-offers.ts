import { SEO_OFFERS, seoOfferById, seoOfferFromContext, type SeoOffer } from "@/lib/crm/seo-offers";
import {
  WEBSITE_OFFERS,
  websiteOfferById,
  websiteOfferFromText,
  websiteOfferFromValue,
  type WebsiteOffer,
} from "@/lib/crm/website-offers";

export type InvoiceOffer = WebsiteOffer | SeoOffer;

export const INVOICE_OFFERS: InvoiceOffer[] = [...WEBSITE_OFFERS, ...SEO_OFFERS];

export function invoiceOfferById(id: string) {
  return websiteOfferById(id) ?? seoOfferById(id);
}

export function invoiceOfferFromContext(text: string, amount: number) {
  return (
    websiteOfferFromText(text) ??
    seoOfferFromContext(text, amount) ??
    websiteOfferFromValue(amount)
  );
}

export function detectInvoiceOffer(
  items: Array<{ description?: string; unitPrice?: number; quantity?: number }>,
) {
  return (
    INVOICE_OFFERS.find((offer) => {
      if (items.length !== offer.items.length) return false;
      return offer.items.every((line, index) => {
        const item = items[index];
        return (
          item?.description === line.description &&
          Number(item.unitPrice) === line.unitPrice &&
          Number(item.quantity ?? 1) === 1
        );
      });
    }) ?? null
  );
}
