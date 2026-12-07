import { FormEvent, useState } from 'react';
import { useAppDispatch, useAppSelector, resetAll } from '../store';
import { setCurrency, setProfile, setTheme } from '../store/settingsSlice';
import { selectTransactions } from '../store/selectors';
import { download, transactionsToCsv } from '../utils/format';
import type { Settings as S } from '../types';

export default function Settings() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);
  const txs = useAppSelector(selectTransactions);
  const [name, setName] = useState(settings.userName);
  const [email, setEmail] = useState(settings.email);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setErr('Enter a name and a valid email address.');
      return;
    }
    setErr('');
    dispatch(setProfile({ userName: name.trim(), email: email.trim() }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Profile, appearance and your data.</p>
        </div>
      </div>

      <div className="settings-grid">
        <form className="card settings-card" onSubmit={save} noValidate>
          <h2>Profile</h2>
          <div className="field">
            <label htmlFor="s-name">Full name</label>
            <input id="s-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-email">Email</label>
            <input id="s-email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {err && <span className="error" style={{ color: 'var(--red)', fontSize: 12 }}>{err}</span>}
          <div>
            <button className="btn btn--primary" type="submit">
              {saved ? 'Saved ✓' : 'Save profile'}
            </button>
          </div>
        </form>

        <div className="card settings-card">
          <h2>Preferences</h2>
          <div className="field">
            <label>Theme</label>
            <div className="segmented">
              {(['light', 'dark'] as S['theme'][]).map((t) => (
                <button key={t} className={settings.theme === t ? 'active' : ''} onClick={() => dispatch(setTheme(t))}>
                  {t === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="s-cur">Currency</label>
            <select id="s-cur" className="select" value={settings.currency} onChange={(e) => dispatch(setCurrency(e.target.value as S['currency']))}>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
              <option value="GBP">British Pound (£)</option>
              <option value="INR">Indian Rupee (₹)</option>
            </select>
            <span className="muted" style={{ fontSize: 12 }}>Changes the display format only; amounts are not converted.</span>
          </div>
        </div>

        <div className="card settings-card">
          <h2>Your data</h2>
          <p className="muted" style={{ fontSize: 13 }}>
            Everything is stored in this browser (localStorage). {txs.length} transactions saved.
          </p>
          <div className="actions" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" onClick={() => download('transactions.csv', transactionsToCsv(txs))}>
              Export all as CSV
            </button>
            <button className="btn btn--danger" onClick={() => window.confirm('Reset everything to demo data?') && resetAll()}>
              Reset demo data
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
