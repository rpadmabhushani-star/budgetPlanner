import { Link } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import Icon from './Icon';
import { useAppSelector } from '../store';
import { selectCurrentSpending } from '../store/selectors';
import { categoryMap, EXPENSE_CATEGORIES } from '../data/seed';
import { useMoney } from '../hooks';

export default function BudgetDonut({ compact = false }: { compact?: boolean }) {
  const money = useMoney();
  const spending = useAppSelector(selectCurrentSpending);
  const data = EXPENSE_CATEGORIES.map((c) => ({
    id: c.id,
    name: c.label,
    value: spending[c.id] ?? 0,
    color: c.color,
  })).filter((d) => d.value > 0);
  const total = data.reduce((a, d) => a + d.value, 0);

  return (
    <div className="card donut-card">
      <div className="card__head">
        <h2>Budget</h2>
        {!compact && (
          <Link to="/budget" className="btn btn--icon btn--sm round" aria-label="Open budget">
            <Icon name="arrow" size={16} />
          </Link>
        )}
      </div>
      <div className="donut">
        <ul className="donut__legend">
          {EXPENSE_CATEGORIES.slice(0, 6).map((c) => (
            <li key={c.id}>
              <i style={{ background: c.color }} />
              {categoryMap[c.id].label}
            </li>
          ))}
        </ul>
        <div className="donut__chart">
          {total === 0 ? (
            <div className="empty">No spending yet this month</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  innerRadius="68%"
                  outerRadius="95%"
                  paddingAngle={3}
                  cornerRadius={6}
                  stroke="none"
                >
                  {data.map((d) => (
                    <Cell key={d.id} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number, n: string) => [money(v), n]}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text)',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="donut__center">
            <small className="muted">Total for month</small>
            <strong>{money(total)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
