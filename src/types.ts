export type CategoryId =
  | 'cafe'
  | 'entertainment'
  | 'investments'
  | 'food'
  | 'health'
  | 'travel'
  | 'shopping'
  | 'subscription'
  | 'salary'
  | 'other';

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

export type TxType = 'income' | 'expense';

export interface Account {
  id: string;
  name: string;
  kind: 'card' | 'bank' | 'cash';
  last4?: string;
  balance: number;
  color: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO
  amount: number; // positive number
  type: TxType;
  payee: string;
  method: string;
  accountId: string;
  category: CategoryId;
  note?: string;
}

export interface Budget {
  id: string;
  category: CategoryId;
  limit: number; // monthly limit
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  deadline?: string;
}

export interface Settings {
  theme: 'light' | 'dark';
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  userName: string;
  email: string;
  widgets: Record<WidgetId, boolean>;
}

export type WidgetId = 'stats' | 'moneyFlow' | 'budget' | 'transactions' | 'goals';
