import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAppSelector } from '../store';
import { makeSelectMonthlyFlow, selectAccounts } from '../store/selectors';
import { compactMoney } from '../utils/format';
import { useMoney } from '../hooks';

export default function MoneyFlowChart({ height = 220 }: { height?: number }) {
  const money = useMoney();
  const currency = useAppSelector((s) => s.settings.currency);
  const accounts = useAppSelector(selectAccounts);
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [acc, setAcc] = useState<string>('all');
  const selector = useMemo(() => makeSelectMonthlyFlow(year, acc), [year, acc]);
  const data = useAppSelector(selector);

  return (
    <div className="card">
      <div className="card__head">
        <h2>Money flow</h2>
        <div className="legend-row">
          <span className="legend"><i style={{ background: 'var(--primary)' }} /> Income</span>
          <span className="legend"><i style={{ background: 'var(--primary-soft)' }} /> Expense</span>
          <select className="select select--pill" value={acc} onChange={(e) => setAcc(e.target.value)} aria-label="Account">
            <option value="all">All accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select className="select select--pill" value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Year">
            <option value={thisYear}>This year</option>
            <option value={thisYear - 1}>Last year</option>
          </select>
        </div>
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={48}
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              tickFormatter={(v) => compactMoney(v, currency)}
            />
            <Tooltip
              cursor={{ fill: 'var(--primary-faint)', opacity: 0.5 }}
              formatter={(v: number, n: string) => [money(v), n === 'income' ? 'Income' : 'Expense']}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: 'var(--text)',
                fontSize: 12,
              }}
            />
            <Bar dataKey="income" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="expense" fill="var(--primary-soft)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
