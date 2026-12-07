import { Link } from 'react-router-dom';
import Icon from './Icon';
import { useAppSelector } from '../store';
import { selectGoals } from '../store/selectors';
import { useMoney } from '../hooks';

export default function GoalsList() {
  const money = useMoney();
  const goals = useAppSelector(selectGoals);

  return (
    <div className="card">
      <div className="card__head">
        <h2>Saving goals</h2>
        <Link to="/goals" className="btn btn--icon btn--sm round" aria-label="Open goals">
          <Icon name="arrow" size={16} />
        </Link>
      </div>
      <div className="goal-list">
        {goals.length === 0 && <div className="empty">No goals yet.</div>}
        {goals.slice(0, 4).map((g) => {
          const p = Math.round((g.saved / g.target) * 100);
          return (
            <div key={g.id} className="goal-mini">
              <div className="goal-mini__row">
                <span>{g.name}</span>
                <span style={{ color: 'var(--primary)' }}>{money(g.target)}</span>
              </div>
              <div className="progress">
                <div className="progress__bar" style={{ width: `${Math.max(p, 3)}%` }}>
                  {p >= 15 ? `${p}%` : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
