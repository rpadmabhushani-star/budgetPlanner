import { FormEvent, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import TransactionsTable from '../components/TransactionsTable';
import { useAppDispatch, useAppSelector } from '../store';
import { addAccount, deleteAccount } from '../store/accountsSlice';
import { selectAccounts, selectTransactions } from '../store/selectors';
import { useMoney } from '../hooks';
import type { Account } from '../types';

const COLORS = ['#7c6cf6', '#2b2b3a', '#4caf7a', '#f2b872', '#f0a6ca'];

export default function Wallet() {
  const dispatch = useAppDispatch();
  const money = useMoney();
  const accounts = useAppSelector(selectAccounts);
  const txs = useAppSelector(selectTransactions);
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const [name, setName] = useState('');
  const [kind, setKind] = useState<Account['kind']>('card');
  const [last4, setLast4] = useState('');
  const [balance, setBalance] = useState('');

  const total = accounts.reduce((a, x) => a + x.balance, 0);
  const sel = accounts.find((a) => a.id === selected);
  const rows = txs.filter((t) => !selected || t.accountId === selected).slice(0, 8);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch(
      addAccount({
        name: name.trim(),
        kind,
        last4: kind === 'card' && last4 ? last4.slice(-4) : undefined,
        balance: Number(balance) || 0,
        color: COLORS[accounts.length % COLORS.length],
      }),
    );
    setAdding(false);
    setName('');
    setLast4('');
    setBalance('');
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Wallet</h1>
          <p>Combined balance across {accounts.length} accounts: {money(total)}</p>
        </div>
        <div className="actions">
          <button className="btn btn--primary" onClick={() => setAdding(true)}>
            <Icon name="plus" size={16} /> Add account
          </button>
        </div>
      </div>

      <div className="wallet-grid">
        {accounts.map((a) => (
          <button
            key={a.id}
            className={`wallet-card ${selected === a.id ? 'wallet-card--active' : ''}`}
            style={{ background: a.color }}
            onClick={() => setSelected(selected === a.id ? null : a.id)}
          >
            <span className="wallet-card__kind">{a.kind}</span>
            <span className="wallet-card__name">{a.name}</span>
            <span className="wallet-card__bal">{money(a.balance)}</span>
            <span className="wallet-card__num">{a.last4 ? `•••• ${a.last4}` : ' '}</span>
          </button>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card__head">
          <h2>{sel ? `${sel.name} activity` : 'Recent activity'}</h2>
          {sel && (
            <button
              className="btn btn--sm btn--danger"
              onClick={() => {
                if (window.confirm(`Remove ${sel.name}?`)) {
                  dispatch(deleteAccount(sel.id));
                  setSelected(null);
                }
              }}
            >
              <Icon name="trash" size={14} /> Remove account
            </button>
          )}
        </div>
        <TransactionsTable rows={rows} />
      </div>

      {adding && (
        <Modal title="Add account" onClose={() => setAdding(false)}>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="a-name">Name</label>
              <input id="a-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="a-kind">Type</label>
                <select id="a-kind" className="select" value={kind} onChange={(e) => setKind(e.target.value as Account['kind'])}>
                  <option value="card">Card</option>
                  <option value="bank">Bank / savings</option>
                  <option value="cash">Cash</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="a-bal">Balance</label>
                <input id="a-bal" className="input" type="number" value={balance} onChange={(e) => setBalance(e.target.value)} />
              </div>
            </div>
            {kind === 'card' && (
              <div className="field">
                <label htmlFor="a-last4">Last 4 digits</label>
                <input id="a-last4" className="input" maxLength={4} value={last4} onChange={(e) => setLast4(e.target.value.replace(/\D/g, ''))} />
              </div>
            )}
            <div className="modal__actions">
              <button type="button" className="btn" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button className="btn btn--primary" type="submit">
                Add account
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
