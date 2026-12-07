import { Link } from 'react-router-dom';
import Icon from './Icon';
import { useMoney } from '../hooks';

export default function StatCard({
  title,
  value,
  change,
  invertGood = false,
  to,
}: {
  title: string;
  value: number;
  change: number;
  /** For expenses, a rise is bad. */
  invertGood?: boolean;
  to: string;
}) {
  const money = useMoney();
  const up = change >= 0;
  const good = invertGood ? !up : up;
  const whole = Math.trunc(value);
  const cents = '.' + Math.abs(Math.round((value - whole) * 100)).toString().padStart(2, '0');

  return (
    <div className="card stat">
      <div className="stat__top">
        <h3>{title}</h3>
        <Link to={to} className="btn btn--icon btn--sm round" aria-label={`Open ${title}`}>
          <Icon name="arrow" size={16} />
        </Link>
      </div>
      <p className="stat__value">
        {money(whole)}
        <span className="muted">{cents}</span>
      </p>
      <div className="stat__foot">
        <span className={`chip ${Math.abs(change) < 0.05 ? 'chip--neutral' : good ? 'chip--up' : 'chip--down'}`}>
          {up ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
        </span>
        <span className="muted">vs last month</span>
      </div>
    </div>
  );
}
