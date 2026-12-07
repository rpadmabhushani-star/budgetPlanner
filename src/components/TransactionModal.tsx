import { FormEvent, useState } from 'react';
import Modal from './Modal';
import { useAppDispatch, useAppSelector } from '../store';
import { addTransaction, updateTransaction } from '../store/transactionsSlice';
import { selectAccounts } from '../store/selectors';
import { CATEGORIES } from '../data/seed';
import type { CategoryId, Transaction, TxType } from '../types';
import { toInputDateTime } from '../utils/format';

function nowLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function TransactionModal({
  existing,
  onClose,
}: {
  existing?: Transaction;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const accounts = useAppSelector(selectAccounts);

  const [type, setType] = useState<TxType>(existing?.type ?? 'expense');
  const [payee, setPayee] = useState(existing?.payee ?? '');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [date, setDate] = useState(existing ? toInputDateTime(existing.date) : nowLocal());
  const [accountId, setAccountId] = useState(existing?.accountId ?? accounts[0]?.id ?? '');
  const [category, setCategory] = useState<CategoryId>(existing?.category ?? 'food');
  const [note, setNote] = useState(existing?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const n = Number(amount);
    if (!payee.trim()) errs.payee = 'Enter a payee or source.';
    if (!n || n <= 0) errs.amount = 'Enter an amount greater than 0.';
    if (!accountId) errs.account = 'Choose an account.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const acc = accounts.find((a) => a.id === accountId)!;
    const tx = {
      date: date.length === 16 ? `${date}:00` : date,
      amount: n,
      type,
      payee: payee.trim(),
      method: acc.last4 ? `${acc.name.split(' ')[0]} **${acc.last4}` : acc.name,
      accountId,
      category: type === 'income' ? ('salary' as CategoryId) : category,
      note: note.trim() || undefined,
    };
    if (existing) dispatch(updateTransaction({ ...tx, id: existing.id }));
    else dispatch(addTransaction(tx));
    onClose();
  };

  return (
    <Modal title={existing ? 'Edit transaction' : 'Add transaction'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="segmented" role="tablist" style={{ alignSelf: 'flex-start' }}>
          <button type="button" className={type === 'expense' ? 'active' : ''} onClick={() => setType('expense')}>
            Expense
          </button>
          <button type="button" className={type === 'income' ? 'active' : ''} onClick={() => setType('income')}>
            Income
          </button>
        </div>

        <div className="field">
          <label htmlFor="tx-payee">{type === 'income' ? 'Source' : 'Payee'}</label>
          <input id="tx-payee" className="input" value={payee} onChange={(e) => setPayee(e.target.value)} />
          {errors.payee && <span className="error">{errors.payee}</span>}
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="tx-amount">Amount</label>
            <input
              id="tx-amount"
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            {errors.amount && <span className="error">{errors.amount}</span>}
          </div>
          <div className="field">
            <label htmlFor="tx-date">Date &amp; time</label>
            <input id="tx-date" className="input" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="tx-acc">Account</label>
            <select id="tx-acc" className="select" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {errors.account && <span className="error">{errors.account}</span>}
          </div>
          {type === 'expense' && (
            <div className="field">
              <label htmlFor="tx-cat">Category</label>
              <select id="tx-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
                {CATEGORIES.filter((c) => c.id !== 'salary').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="tx-note">Note (optional)</label>
          <input id="tx-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            {existing ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
