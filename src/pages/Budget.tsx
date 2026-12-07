import { useState } from 'react';
import Icon from '../components/Icon';
import BudgetDonut from '../components/BudgetDonut';
import { useAppDispatch, useAppSelector } from '../store';
import { removeBudget, setBudget } from '../store/budgetsSlice';
import { selectBudgets, selectCurrentSpending } from '../store/selectors';
import { categoryMap, EXPENSE_CATEGORIES } from '../data/seed';
import { useMoney } from '../hooks';
import type { CategoryId } from '../types';

export default function Budget() {
  const dispatch = useAppDispatch();
  const money = useMoney();
  const budgets = useAppSelector(selectBudgets);
  const spending = useAppSelector(selectCurrentSpending);

  const [category, setCategory] = useState<CategoryId>('food');
  const [limit, setLimit] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');

  const totalLimit = budgets.reduce((a, b) => a + b.limit, 0);
  const totalSpent = budgets.reduce((a, b) => a + (spending[b.category] ?? 0), 0);
  const remaining = totalLimit - totalSpent;
  const unbudgeted = EXPENSE_CATEGORIES.filter((c) => !budgets.some((b) => b.category === c.id));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Budget</h1>
          <p>Monthly limits per category and how much you have used so far.</p>
        </div>
      </div>

      <div className="grid budget-top">
        <div className="card">
          <div className="card__head">
            <h2>This month</h2>
          </div>
          <div className="budget-sum">
            <div>
              <small className="muted">Budgeted</small>
              <strong>{money(totalLimit)}</strong>
            </div>
            <div>
              <small className="muted">Spent</small>
              <strong>{money(totalSpent)}</strong>
            </div>
            <div>
              <small className="muted">{remaining >= 0 ? 'Remaining' : 'Over by'}</small>
              <strong style={{ color: remaining >= 0 ? 'var(--green)' : 'var(--red)' }}>{money(Math.abs(remaining))}</strong>
            </div>
          </div>
          <div className={`progress ${totalSpent > totalLimit ? 'progress--over' : totalSpent > totalLimit * 0.8 ? 'progress--warn' : ''}`} style={{ marginTop: 16 }}>
            <div className="progress__bar" style={{ width: `${Math.min(100, totalLimit ? (totalSpent / totalLimit) * 100 : 0)}%` }} />
          </div>

          <form
            className="budget-add"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number(limit);
              if (n > 0) {
                dispatch(setBudget({ category, limit: n }));
                setLimit('');
              }
            }}
          >
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)} aria-label="Category">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                  {unbudgeted.some((u) => u.id === c.id) ? '' : ' (update)'}
                </option>
              ))}
            </select>
            <input className="input" type="number" min="0" placeholder="Monthly limit" value={limit} onChange={(e) => setLimit(e.target.value)} aria-label="Monthly limit" />
            <button className="btn btn--primary" type="submit">
              <Icon name="plus" size={16} /> Set
            </button>
          </form>
        </div>
        <BudgetDonut compact />
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card__head">
          <h2>Categories</h2>
        </div>
        {budgets.length === 0 && <div className="empty">No budgets yet. Set a limit above.</div>}
        <div className="budget-list">
          {budgets.map((b) => {
            const spent = spending[b.category] ?? 0;
            const p = b.limit ? (spent / b.limit) * 100 : 0;
            const state = p >= 100 ? 'over' : p >= 80 ? 'warn' : '';
            const cat = categoryMap[b.category];
            return (
              <div key={b.id} className="budget-row">
                <div className="budget-row__top">
                  <span className="budget-row__name">
                    <i style={{ background: cat.color }} />
                    {cat.label}
                  </span>
                  <span>
                    <strong>{money(spent)}</strong> <span className="muted">of </span>
                    {editId === b.id ? (
                      <input
                        autoFocus
                        className="input inline-input"
                        type="number"
                        value={editVal}
                        onChange={(e) => setEditVal(e.target.value)}
                        onBlur={() => {
                          const n = Number(editVal);
                          if (n > 0) dispatch(setBudget({ category: b.category, limit: n }));
                          setEditId(null);
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                      />
                    ) : (
                      <button
                        className="link-btn"
                        onClick={() => {
                          setEditId(b.id);
                          setEditVal(String(b.limit));
                        }}
                        title="Click to edit limit"
                      >
                        {money(b.limit)}
                      </button>
                    )}
                    <button className="btn btn--icon btn--sm btn--danger" style={{ marginLeft: 8 }} aria-label={`Remove ${cat.label} budget`} onClick={() => dispatch(removeBudget(b.id))}>
                      <Icon name="trash" size={13} />
                    </button>
                  </span>
                </div>
                <div className={`progress ${state ? `progress--${state}` : ''}`}>
                  <div className="progress__bar" style={{ width: `${Math.min(100, p)}%` }} />
                </div>
                <small className={state === 'over' ? 'over-text' : 'muted'}>
                  {p >= 100 ? `Over by ${money(spent - b.limit)}` : `${money(b.limit - spent)} left · ${Math.round(p)}% used`}
                </small>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
