import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import StatCard from '../components/StatCard';
import MoneyFlowChart from '../components/MoneyFlowChart';
import BudgetDonut from '../components/BudgetDonut';
import GoalsList from '../components/GoalsList';
import TransactionsTable from '../components/TransactionsTable';
import TransactionModal from '../components/TransactionModal';
import { useAppDispatch, useAppSelector } from '../store';
import { toggleWidget } from '../store/settingsSlice';
import { selectMonthTotals, selectTotalBalance, selectTotalSavings, selectTransactions } from '../store/selectors';
import type { WidgetId } from '../types';

const WIDGET_LABELS: Record<WidgetId, string> = {
  stats: 'Summary cards',
  moneyFlow: 'Money flow',
  budget: 'Budget',
  transactions: 'Recent transactions',
  goals: 'Saving goals',
};

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);
  const totals = useAppSelector(selectMonthTotals);
  const balance = useAppSelector(selectTotalBalance);
  const savings = useAppSelector(selectTotalSavings);
  const txs = useAppSelector(selectTransactions);
  const [manage, setManage] = useState(false);
  const [adding, setAdding] = useState(false);
  const w = settings.widgets;
  const firstName = settings.userName.split(' ')[0];
  const monthLabel = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Welcome back, {firstName}!</h1>
          <p>It is the best time to manage your finances</p>
        </div>
        <div className="actions">
          <span className="btn" style={{ cursor: 'default' }}>
            <Icon name="calendar" size={16} /> {monthLabel}
          </span>
          <button className="btn" onClick={() => setManage((m) => !m)} aria-expanded={manage}>
            <Icon name="grid" size={16} /> Manage widgets
          </button>
          <button className="btn btn--primary" onClick={() => setAdding(true)}>
            <Icon name="plus" size={16} /> Add transaction
          </button>
        </div>
      </div>

      {manage && (
        <div className="widget-panel">
          {(Object.keys(WIDGET_LABELS) as WidgetId[]).map((id) => (
            <label key={id}>
              <input type="checkbox" checked={w[id]} onChange={() => dispatch(toggleWidget(id))} />
              {WIDGET_LABELS[id]}
            </label>
          ))}
        </div>
      )}

      <div className="dash-grid">
        {w.stats && (
          <>
            <div className="span-1">
              <StatCard title="Total balance" value={balance} change={totals.netChange} to="/wallet" />
            </div>
            <div className="span-1">
              <StatCard title="Income" value={totals.income} change={totals.incomeChange} to="/analytics" />
            </div>
            <div className="span-1">
              <StatCard title="Expense" value={totals.expense} change={totals.expenseChange} invertGood to="/transactions" />
            </div>
            <div className="span-1">
              <StatCard title="Total savings" value={savings} change={12.1} to="/goals" />
            </div>
          </>
        )}

        {w.moneyFlow && (
          <div className={w.budget ? 'span-3' : 'span-4'}>
            <MoneyFlowChart />
          </div>
        )}
        {w.budget && (
          <div className={w.moneyFlow ? 'span-1' : 'span-4'}>
            <BudgetDonut />
          </div>
        )}

        {w.transactions && (
          <div className={w.goals ? 'span-3' : 'span-4'}>
            <div className="card">
              <div className="card__head">
                <h2>Recent transactions</h2>
                <Link to="/transactions" className="btn btn--sm">
                  See all ›
                </Link>
              </div>
              <TransactionsTable rows={txs.slice(0, 5)} />
            </div>
          </div>
        )}
        {w.goals && (
          <div className={w.transactions ? 'span-1' : 'span-4'}>
            <GoalsList />
          </div>
        )}
      </div>

      {adding && <TransactionModal onClose={() => setAdding(false)} />}
    </>
  );
}
