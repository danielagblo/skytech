export interface SeoOfferItem {
  description: string;
  unitPrice: number;
  subLines?: string[];
}

export interface SeoOffer {
  id: "silver" | "gold" | "platinum";
  name: string;
  total: number;
  items: SeoOfferItem[];
}

const offer = (
  id: SeoOffer["id"],
  name: string,
  total: number,
  optimisation: string,
  subLines: string[] = [],
): SeoOffer => ({
  id,
  name,
  total,
  items: [{ description: optimisation, unitPrice: total, subLines }],
});

export const PLATINUM_INCLUDED = [
  "Google Map optimisation for advanced SEO",
  "Keyword research / backlinks optimisation",
  "GEO optimisation",
  "AEO optimisation",
];

export const SEO_OFFERS: SeoOffer[] = [
  offer("silver", "SEO Silver", 1500, "Once weekly optimisation"),
  offer("gold", "SEO Gold", 3500, "3 weekly optimisation"),
  offer("platinum", "SEO Platinum", 7500, "8 times weekly optimisation", PLATINUM_INCLUDED),
];

export function seoOfferById(id: string) {
  return SEO_OFFERS.find((item) => item.id === id) ?? null;
}

export function seoOfferFromContext(text: string, amount: number) {
  const value = text.toLowerCase();
  if (value.includes("website")) return null;
  if (
    !/\bseo\b/.test(value) &&
    !value.includes("optimisation") &&
    !value.includes("optimization")
  ) {
    return null;
  }
  if (value.includes("platinum")) return seoOfferById("platinum");
  if (/\bgold\b/.test(value)) return seoOfferById("gold");
  if (value.includes("silver")) return seoOfferById("silver");
  if (amount === 7500) return seoOfferById("platinum");
  if (amount === 3500) return seoOfferById("gold");
  if (amount === 1500) return seoOfferById("silver");
  return null;
}
