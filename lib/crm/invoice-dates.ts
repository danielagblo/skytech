export function parseIssueDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }
  const text = String(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(`${text}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function invalidAfterIssue(value: unknown): Date | null {
  const issued = parseIssueDate(value);
  if (!issued) return null;
  return validFor14Days(issued);
}

/** Calendar day of invoice creation, without shifting across midnight. */
export function createdOn(value?: unknown): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const text = value ? String(value) : "";
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = text ? new Date(text) : new Date();
  const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function validFor14Days(created: Date): Date {
  const due = new Date(created.getFullYear(), created.getMonth(), created.getDate());
  due.setDate(due.getDate() + 14);
  return due;
}

export function formatCalendarDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
