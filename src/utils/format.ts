import type { Settings, Transaction } from '../types';

const LOCALES: Record<Settings['currency'], string> = {
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
  INR: 'en-IN',
};

export function formatMoney(value: number, currency: Settings['currency'] = 'USD', cents = false) {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(value);
}

export function compactMoney(value: number, currency: Settings['currency'] = 'USD') {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  const day = d.getDate();
  const mon = d.toLocaleString('en-US', { month: 'short' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${mon} ${time}`;
}

export function toInputDateTime(iso: string) {
  return iso.slice(0, 16);
}

export function transactionsToCsv(txs: Transaction[]) {
  const head = ['Date', 'Type', 'Amount', 'Payee', 'Method', 'Category', 'Note'];
  const rows = txs.map((t) =>
    [t.date, t.type, t.amount, t.payee, t.method, t.category, t.note ?? '']
      .map((c) => `"${String(c).replace(/"/g, '""')}"`)
      .join(','),
  );
  return [head.join(','), ...rows].join('\n');
}

export function download(filename: string, content: string, mime = 'text/csv') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
