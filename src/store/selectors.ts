import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';
import type { CategoryId, Transaction } from '../types';

export const selectTransactions = (s: RootState) => s.transactions;
export const selectBudgets = (s: RootState) => s.budgets;
export const selectGoals = (s: RootState) => s.goals;
export const selectAccounts = (s: RootState) => s.accounts;
export const selectSettings = (s: RootState) => s.settings;

export const monthKey = (iso: string) => iso.slice(0, 7); // YYYY-MM

export function currentMonthKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export function prevMonthKey(d = new Date()) {
  return currentMonthKey(new Date(d.getFullYear(), d.getMonth() - 1, 1));
}

const sum = (txs: Transaction[]) => txs.reduce((a, t) => a + t.amount, 0);
const pct = (cur: number, prev: number) => (prev === 0 ? 0 : ((cur - prev) / prev) * 100);

export const selectMonthTotals = createSelector([selectTransactions], (txs) => {
  const now = new Date();
  const cur = currentMonthKey(now);
  const prev = prevMonthKey(now);
  const today = now.getDate();
  // Compare month-to-date against the same days of the previous month.
  const inMonth = (k: string, type: Transaction['type']) =>
    sum(
      txs.filter(
        (t) =>
          monthKey(t.date) === k &&
          t.type === type &&
          Number(t.date.slice(8, 10)) <= today,
      ),
    );
  const income = inMonth(cur, 'income');
  const expense = inMonth(cur, 'expense');
  const pIncome = inMonth(prev, 'income');
  const pExpense = inMonth(prev, 'expense');
  return {
    income,
    expense,
    net: income - expense,
    incomeChange: pct(income, pIncome),
    expenseChange: pct(expense, pExpense),
    netChange: pct(income - expense, pIncome - pExpense),
  };
});

export const selectTotalBalance = createSelector([selectAccounts], (accs) =>
  accs.filter((a) => a.kind !== 'bank').reduce((n, a) => n + a.balance, 0),
);
export const selectTotalSavings = createSelector([selectAccounts], (accs) =>
  accs.filter((a) => a.kind === 'bank').reduce((n, a) => n + a.balance, 0),
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Income vs expense for each month of the given year. */
export const makeSelectMonthlyFlow = (year: number, accountId: string | 'all') =>
  createSelector([selectTransactions], (txs) => {
    return MONTHS.map((label, i) => {
      const key = `${year}-${String(i + 1).padStart(2, '0')}`;
      const rows = txs.filter(
        (t) => monthKey(t.date) === key && (accountId === 'all' || t.accountId === accountId),
      );
      return {
        month: label,
        key,
        income: sum(rows.filter((t) => t.type === 'income')),
        expense: sum(rows.filter((t) => t.type === 'expense')),
      };
    });
  });

/** Expense totals per category for a month key. */
export function spendingByCategory(txs: Transaction[], key: string): Record<CategoryId, number> {
  const out = {} as Record<CategoryId, number>;
  for (const t of txs) {
    if (t.type !== 'expense' || monthKey(t.date) !== key) continue;
    out[t.category] = (out[t.category] ?? 0) + t.amount;
  }
  return out;
}

export const selectCurrentSpending = createSelector([selectTransactions], (txs) =>
  spendingByCategory(txs, currentMonthKey()),
);
export const selectPreviousSpending = createSelector([selectTransactions], (txs) =>
  spendingByCategory(txs, prevMonthKey()),
);
