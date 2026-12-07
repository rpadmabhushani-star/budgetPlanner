import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import TransactionsTable from '../components/TransactionsTable';
import TransactionModal from '../components/TransactionModal';
import { useAppDispatch, useAppSelector } from '../store';
import { deleteTransaction } from '../store/transactionsSlice';
import { selectAccounts, selectTransactions } from '../store/selectors';
import { CATEGORIES } from '../data/seed';
import { download, transactionsToCsv } from '../utils/format';
import { useMoney } from '../hooks';
import type { Transaction } from '../types';

const PAGE_SIZE = 12;

export default function Transactions() {
  const dispatch = useAppDispatch();
  const money = useMoney();
  const txs = useAppSelector(selectTransactions);
  const accounts = useAppSelector(selectAccounts);
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';

  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');
  const [category, setCategory] = useState('all');
  const [account, setAccount] = useState('all');
  const [month, setMonth] = useState('all');
  const [sort, setSort] = useState<'date' | 'amount'>('date');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Transaction | undefined>();
  const [adding, setAdding] = useState(false);

  const months = useMemo(() => Array.from(new Set(txs.map((t) => t.date.slice(0, 7)))).sort().reverse(), [txs]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const rows = txs.filter(
      (t) =>
        (type === 'all' || t.type === type) &&
        (category === 'all' || t.category === category) &&
        (account === 'all' || t.accountId === account) &&
        (month === 'all' || t.date.startsWith(month)) &&
        (!needle || t.payee.toLowerCase().includes(needle) || t.category.includes(needle)),
    );
    return sort === 'amount' ? [...rows].sort((a, b) => b.amount - a.amount) : rows;
  }, [txs, q, type, category, account, month, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const income = filtered.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const expense = filtered.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Transactions</h1>
          <p>
            {filtered.length} results · Income {money(income)} · Expenses {money(expense)}
          </p>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => download('transactions.csv', transactionsToCsv(filtered))}>
            <Icon name="download" size={16} /> Export CSV
          </button>
          <button className="btn btn--primary" onClick={() => setAdding(true)}>
            <Icon name="plus" size={16} /> Add transaction
          </button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            placeholder="Search payee or category"
            value={q}
            onChange={(e) => {
              setParams(e.target.value ? { q: e.target.value } : {});
              setPage(1);
            }}
          />
          <select className="select" value={type} onChange={(e) => reset(setType)(e.target.value as typeof type)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select className="select" value={category} onChange={(e) => reset(setCategory)(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select className="select" value={account} onChange={(e) => reset(setAccount)(e.target.value)}>
            <option value="all">All accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select className="select" value={month} onChange={(e) => reset(setMonth)(e.target.value)}>
            <option value="all">All months</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="date">Newest first</option>
            <option value="amount">Largest first</option>
          </select>
        </div>

        <TransactionsTable
          rows={rows}
          onEdit={setEditing}
          onDelete={(t) => window.confirm(`Delete "${t.payee}"?`) && dispatch(deleteTransaction(t.id))}
        />

        <div className="pager">
          <button className="btn btn--sm" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
            ‹ Prev
          </button>
          <span className="muted">
            Page {safePage} of {pages}
          </span>
          <button className="btn btn--sm" disabled={safePage >= pages} onClick={() => setPage(safePage + 1)}>
            Next ›
          </button>
        </div>
      </div>

      {(adding || editing) && (
        <TransactionModal
          existing={editing}
          onClose={() => {
            setAdding(false);
            setEditing(undefined);
          }}
        />
      )}
    </>
  );
}
