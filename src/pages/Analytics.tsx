import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppSelector } from '../store';
import {
  currentMonthKey,
  makeSelectMonthlyFlow,
  prevMonthKey,
  selectBudgets,
  selectTransactions,
  spendingByCategory,
} from '../store/selectors';
import { categoryMap, EXPENSE_CATEGORIES } from '../data/seed';
import { compactMoney } from '../utils/format';
import { useMoney } from '../hooks';

const tip = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--bg-card)',
  color: 'var(--text)',
  fontSize: 12,
};
const tick = { fontSize: 11, fill: 'var(--text-muted)' };

export default function Analytics() {
  const money = useMoney();
  const currency = useAppSelector((s) => s.settings.currency);
  const txs = useAppSelector(selectTransactions);
  const budgets = useAppSelector(selectBudgets);
  const year = new Date().getFullYear();

  const months = useMemo(() => Array.from(new Set(txs.map((t) => t.date.slice(0, 7)))).sort().reverse(), [txs]);
  const [a, setA] = useState(prevMonthKey());
  const [b, setB] = useState(currentMonthKey());

  const flow = useAppSelector(useMemo(() => makeSelectMonthlyFlow(year, 'all'), [year]));
  const trend = flow.map((m) => ({ ...m, savings: m.income - m.expense }));

  const spendA = spendingByCategory(txs, a);
  const spendB = spendingByCategory(txs, b);
  const compare = EXPENSE_CATEGORIES.map((c) => ({
    name: c.label.split(' ')[0],
    full: c.label,
    [a]: spendA[c.id] ?? 0,
    [b]: spendB[c.id] ?? 0,
  }));
  const totalA = Object.values(spendA).reduce((x, y) => x + y, 0);
  const totalB = Object.values(spendB).reduce((x, y) => x + y, 0);
  const diff = totalA ? ((totalB - totalA) / totalA) * 100 : 0;

  const rows = EXPENSE_CATEGORIES.map((c) => {
    const x = spendA[c.id] ?? 0;
    const y = spendB[c.id] ?? 0;
    const limit = budgets.find((bd) => bd.category === c.id)?.limit;
    return { c, x, y, delta: y - x, limit };
  })
    .filter((r) => r.x || r.y)
    .sort((p, q) => Math.abs(q.delta) - Math.abs(p.delta));

  const top = rows[0];
  const ytdIncome = flow.reduce((s, m) => s + m.income, 0);
  const ytdExpense = flow.reduce((s, m) => s + m.expense, 0);
  const rate = ytdIncome ? ((ytdIncome - ytdExpense) / ytdIncome) * 100 : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Analytics</h1>
          <p>Trends, savings rate and month-to-month comparison of your expenses.</p>
        </div>
      </div>

      <div className="grid kpi-grid">
        <div className="card">
          <small className="muted">Income this year</small>
          <p className="kpi">{money(ytdIncome)}</p>
        </div>
        <div className="card">
          <small className="muted">Expenses this year</small>
          <p className="kpi">{money(ytdExpense)}</p>
        </div>
        <div className="card">
          <small className="muted">Savings rate</small>
          <p className="kpi" style={{ color: rate >= 0 ? 'var(--green)' : 'var(--red)' }}>{rate.toFixed(1)}%</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card__head">
          <h2>Net savings by month</h2>
        </div>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="sv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c6cf6" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#7c6cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={tick} />
              <YAxis axisLine={false} tickLine={false} width={48} tick={tick} tickFormatter={(v) => compactMoney(v, currency)} />
              <Tooltip formatter={(v: number) => [money(v), 'Net savings']} contentStyle={tip} />
              <Area type="monotone" dataKey="savings" stroke="#7c6cf6" strokeWidth={2.5} fill="url(#sv)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card__head">
          <h2>Compare expenses</h2>
          <div className="legend-row">
            <select className="select select--pill" value={a} onChange={(e) => setA(e.target.value)} aria-label="First month">
              {months.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <span className="muted">vs</span>
            <select className="select select--pill" value={b} onChange={(e) => setB(e.target.value)} aria-label="Second month">
              {months.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
          {money(totalA)} in {a} → {money(totalB)} in {b} (
          <span style={{ color: diff > 0 ? 'var(--red)' : 'var(--green)' }}>
            {diff > 0 ? '+' : ''}
            {diff.toFixed(1)}%
          </span>
          ){top ? ` · biggest change: ${top.c.label} (${top.delta >= 0 ? '+' : ''}${money(top.delta)})` : ''}
        </p>
        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={compare} barGap={4}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tick} />
              <YAxis axisLine={false} tickLine={false} width={48} tick={tick} tickFormatter={(v) => compactMoney(v, currency)} />
              <Tooltip formatter={(v: number, n: string) => [money(v), n]} contentStyle={tip} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey={a} fill="var(--primary-soft)" radius={[6, 6, 0, 0]} />
              <Bar dataKey={b} fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="table-wrap" style={{ marginTop: 16 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th className="num">{a}</th>
                <th className="num">{b}</th>
                <th className="num">Change</th>
                <th className="num">Budget</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, x, y, delta, limit }) => (
                <tr key={c.id}>
                  <td>
                    <span className="payee">
                      <i className="dot" style={{ background: categoryMap[c.id].color }} />
                      {c.label}
                    </span>
                  </td>
                  <td className="num">{money(x)}</td>
                  <td className="num">{money(y)}</td>
                  <td className="num" style={{ color: delta > 0 ? 'var(--red)' : delta < 0 ? 'var(--green)' : undefined }}>
                    {delta > 0 ? '+' : ''}
                    {money(delta)}
                  </td>
                  <td className="num" style={{ color: limit && y > limit ? 'var(--red)' : undefined }}>
                    {limit ? money(limit) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
