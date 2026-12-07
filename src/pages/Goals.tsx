import { FormEvent, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { useAppDispatch, useAppSelector } from '../store';
import { addGoal, contribute, deleteGoal } from '../store/goalsSlice';
import { selectGoals } from '../store/selectors';
import { useMoney } from '../hooks';

function monthsLeft(deadline?: string) {
  if (!deadline) return null;
  const d = new Date(deadline);
  const n = new Date();
  return Math.max(1, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth());
}

export default function Goals() {
  const dispatch = useAppDispatch();
  const money = useMoney();
  const goals = useAppSelector(selectGoals);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('');
  const [deadline, setDeadline] = useState('');
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');

  const totalTarget = goals.reduce((a, g) => a + g.target, 0);
  const totalSaved = goals.reduce((a, g) => a + g.saved, 0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !(Number(target) > 0)) {
      setErr('Enter a name and a target greater than 0.');
      return;
    }
    dispatch(
      addGoal({
        name: name.trim(),
        target: Number(target),
        saved: Math.min(Number(saved) || 0, Number(target)),
        deadline: deadline || undefined,
      }),
    );
    setAdding(false);
    setName('');
    setTarget('');
    setSaved('');
    setDeadline('');
    setErr('');
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Saving goals</h1>
          <p>
            {money(totalSaved)} saved of {money(totalTarget)} across {goals.length} goals
          </p>
        </div>
        <div className="actions">
          <button className="btn btn--primary" onClick={() => setAdding(true)}>
            <Icon name="plus" size={16} /> New goal
          </button>
        </div>
      </div>

      {goals.length === 0 && <div className="card empty">No goals yet. Create one to start saving.</div>}

      <div className="goals-grid">
        {goals.map((g) => {
          const p = Math.round((g.saved / g.target) * 100);
          const left = monthsLeft(g.deadline);
          const remaining = g.target - g.saved;
          const perMonth = left ? remaining / left : null;
          const amt = amounts[g.id] ?? '';
          return (
            <div key={g.id} className="card goal">
              <div className="goal__head">
                <h2>{g.name}</h2>
                <button className="btn btn--icon btn--sm btn--danger" aria-label={`Delete ${g.name}`} onClick={() => window.confirm(`Delete goal "${g.name}"?`) && dispatch(deleteGoal(g.id))}>
                  <Icon name="trash" size={14} />
                </button>
              </div>
              <p className="goal__amount">
                {money(g.saved)} <span className="muted">/ {money(g.target)}</span>
              </p>
              <div className="progress">
                <div className="progress__bar" style={{ width: `${Math.max(p, 3)}%` }}>
                  {p >= 12 ? `${p}%` : ''}
                </div>
              </div>
              <p className="muted goal__meta">
                {p >= 100
                  ? 'Goal reached 🎉'
                  : perMonth
                    ? `Save about ${money(perMonth)} / month to hit it by ${new Date(g.deadline!).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
                    : `${money(remaining)} to go`}
              </p>
              <div className="goal__add">
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Amount"
                  value={amt}
                  onChange={(e) => setAmounts({ ...amounts, [g.id]: e.target.value })}
                  aria-label={`Contribution to ${g.name}`}
                />
                <button
                  className="btn btn--primary"
                  onClick={() => {
                    const n = Number(amt);
                    if (n > 0) {
                      dispatch(contribute({ id: g.id, amount: n }));
                      setAmounts({ ...amounts, [g.id]: '' });
                    }
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {adding && (
        <Modal title="New saving goal" onClose={() => setAdding(false)}>
          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="g-name">Goal name</label>
              <input id="g-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="g-target">Target amount</label>
                <input id="g-target" className="input" type="number" min="0" value={target} onChange={(e) => setTarget(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="g-saved">Already saved</label>
                <input id="g-saved" className="input" type="number" min="0" value={saved} onChange={(e) => setSaved(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="g-date">Target date (optional)</label>
              <input id="g-date" className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            {err && <span style={{ color: 'var(--red)', fontSize: 12 }}>{err}</span>}
            <div className="modal__actions">
              <button type="button" className="btn" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Create goal
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
