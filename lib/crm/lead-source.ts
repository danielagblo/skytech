export function normalizeLeadSource(source?: string | null): string | null {
  if (!source) return null;
  const value = source.trim();
  if (!value) return null;
  if (value.toUpperCase() === "WEBSITE" || value.startsWith("/")) return "WEBSITE";
  return value;
}
