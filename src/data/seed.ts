import type { Account, Budget, Category, CategoryId, Goal, Transaction } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'cafe', label: 'Cafe & Restaurants', color: '#7c6cf6' },
  { id: 'entertainment', label: 'Entertainment', color: '#b4a9fb' },
  { id: 'investments', label: 'Investments', color: '#e3defc' },
  { id: 'food', label: 'Food & Groceries', color: '#2b2b3a' },
  { id: 'health', label: 'Health & Beauty', color: '#7d7d8c' },
  { id: 'travel', label: 'Traveling', color: '#c3c3cc' },
  { id: 'shopping', label: 'Shopping', color: '#f0a6ca' },
  { id: 'subscription', label: 'Subscription', color: '#6ec9b4' },
  { id: 'salary', label: 'Salary', color: '#4caf7a' },
  { id: 'other', label: 'Other', color: '#f2b872' },
];

export const categoryMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  Category
>;

export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'salary');

export const ACCOUNTS: Account[] = [
  { id: 'acc-visa', name: 'Visa Platinum', kind: 'card', last4: '3254', balance: 6420, color: '#7c6cf6' },
  { id: 'acc-mc', name: 'Mastercard Gold', kind: 'card', last4: '2154', balance: 4180, color: '#2b2b3a' },
  { id: 'acc-bank', name: 'Savings Account', kind: 'bank', balance: 32913, color: '#4caf7a' },
  { id: 'acc-cash', name: 'Cash Wallet', kind: 'cash', balance: 1100, color: '#f2b872' },
];

/** Deterministic pseudo random so seed data is stable. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const PAYEES: Record<string, { payee: string; category: CategoryId; min: number; max: number; acc: string }[]> = {
  expense: [
    { payee: 'YouTube', category: 'subscription', min: 10, max: 14, acc: 'acc-visa' },
    { payee: 'Netflix', category: 'subscription', min: 12, max: 16, acc: 'acc-visa' },
    { payee: 'Reserved', category: 'shopping', min: 80, max: 220, acc: 'acc-mc' },
    { payee: 'Yaposhka', category: 'cafe', min: 40, max: 120, acc: 'acc-mc' },
    { payee: 'Starbucks', category: 'cafe', min: 6, max: 18, acc: 'acc-visa' },
    { payee: 'Whole Foods', category: 'food', min: 60, max: 180, acc: 'acc-mc' },
    { payee: 'Cinema City', category: 'entertainment', min: 20, max: 60, acc: 'acc-visa' },
    { payee: 'Pharmacy Plus', category: 'health', min: 15, max: 90, acc: 'acc-mc' },
    { payee: 'Airbnb', category: 'travel', min: 120, max: 340, acc: 'acc-visa' },
    { payee: 'Vanguard ETF', category: 'investments', min: 100, max: 400, acc: 'acc-bank' },
  ],
};

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function buildSeedTransactions(): Transaction[] {
  const rand = rng(42);
  const out: Transaction[] = [];
  const now = new Date();
  const year = now.getFullYear();
  let id = 1;

  // Last 12 months of data, ending with the current month.
  for (let back = 11; back >= 0; back--) {
    const d = new Date(year, now.getMonth() - back, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const maxDay = back === 0 ? Math.max(now.getDate(), 1) : daysInMonth;

    // Salary + side income
    out.push({
      id: `t${id++}`,
      date: `${y}-${pad(m + 1)}-01T09:00:00`,
      amount: 6800 + Math.round(rand() * 500),
      type: 'income',
      payee: 'Acme Corp Payroll',
      method: 'Bank transfer',
      accountId: 'acc-bank',
      category: 'salary',
    });
    if (rand() > 0.35) {
      out.push({
        id: `t${id++}`,
        date: `${y}-${pad(m + 1)}-${pad(Math.min(15, maxDay))}T12:00:00`,
        amount: 800 + Math.round(rand() * 1600),
        type: 'income',
        payee: 'Freelance project',
        method: 'Bank transfer',
        accountId: 'acc-bank',
        category: 'salary',
      });
    }

    const count = Math.round(((back === 0 ? maxDay : daysInMonth) / 30) * (30 + Math.floor(rand() * 8)));
    for (let i = 0; i < count; i++) {
      const p = PAYEES.expense[Math.floor(rand() * PAYEES.expense.length)];
      const day = 1 + Math.floor(rand() * maxDay);
      const hour = 8 + Math.floor(rand() * 12);
      const minute = Math.floor(rand() * 4) * 15;
      const acc = ACCOUNTS.find((a) => a.id === p.acc)!;
      out.push({
        id: `t${id++}`,
        date: `${y}-${pad(m + 1)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00`,
        amount: Math.round(p.min + rand() * (p.max - p.min)),
        type: 'expense',
        payee: p.payee,
        method: acc.last4 ? `${acc.name.split(' ')[0]} **${acc.last4}` : acc.name,
        accountId: p.acc,
        category: p.category,
      });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export const BUDGETS: Budget[] = [
  { id: 'b1', category: 'cafe', limit: 700 },
  { id: 'b2', category: 'entertainment', limit: 400 },
  { id: 'b3', category: 'investments', limit: 800 },
  { id: 'b4', category: 'food', limit: 900 },
  { id: 'b5', category: 'health', limit: 300 },
  { id: 'b6', category: 'travel', limit: 600 },
  { id: 'b7', category: 'shopping', limit: 500 },
  { id: 'b8', category: 'subscription', limit: 60 },
];

export const GOALS: Goal[] = [
  { id: 'g1', name: 'MacBook Pro', target: 1650, saved: 412, deadline: '2027-03-01' },
  { id: 'g2', name: 'New car', target: 60000, saved: 25200, deadline: '2028-06-01' },
  { id: 'g3', name: 'New house', target: 150000, saved: 4500, deadline: '2032-01-01' },
];
