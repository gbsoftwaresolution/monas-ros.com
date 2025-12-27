export function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function parseIsoDateToUtcStart(value: string): Date {
  if (!isIsoDate(value)) throw new Error('date must be YYYY-MM-DD');
  const [y, m, d] = value.split('-').map((v) => Number(v));
  const date = new Date(Date.UTC(y!, (m ?? 1) - 1, d!));
  if (Number.isNaN(date.getTime())) throw new Error('date must be YYYY-MM-DD');
  return date;
}

export function formatUtcDateAsIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addUtcDays(date: Date, days: number): Date {
  const ms = date.getTime() + days * 24 * 60 * 60 * 1000;
  return new Date(ms);
}

export function defaultBusinessDate(): Date {
  // Use yesterday (UTC) by default.
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return addUtcDays(todayUtc, -1);
}
