import { FormEvent, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon, { IconName } from './Icon';
import { useAppDispatch, useAppSelector, resetAll } from '../store';
import { setTheme } from '../store/settingsSlice';
import { selectBudgets, selectCurrentSpending } from '../store/selectors';
import { categoryMap } from '../data/seed';
import './layout.scss';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard' },
  { to: '/transactions', label: 'Transactions', icon: 'transactions' },
  { to: '/wallet', label: 'Wallet', icon: 'wallet' },
  { to: '/goals', label: 'Goals', icon: 'goals' },
  { to: '/budget', label: 'Budget', icon: 'budget' },
  { to: '/analytics', label: 'Analytics', icon: 'analytics' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

export default function Layout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const settings = useAppSelector((s) => s.settings);
  const budgets = useAppSelector(selectBudgets);
  const spending = useAppSelector(selectCurrentSpending);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showBell, setShowBell] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    setMobileOpen(false);
    setShowBell(false);
  }, [location.pathname]);

  const alerts = budgets
    .map((b) => ({ b, spent: spending[b.category] ?? 0 }))
    .filter(({ b, spent }) => spent >= b.limit * 0.8)
    .map(({ b, spent }) => ({
      id: b.id,
      text: `${categoryMap[b.category].label} budget ${spent >= b.limit ? 'exceeded' : 'at ' + Math.round((spent / b.limit) * 100) + '%'}`,
      over: spent >= b.limit,
    }));

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/transactions?q=${encodeURIComponent(search)}`);
    setShowSearch(false);
  };

  const initials = settings.userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="shell">
      <div className={`app ${collapsed ? 'app--collapsed' : ''}`}>
        <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
          <div className="sidebar__brand">
            <div className="logo">F</div>
            <span className="brand-name">FinSet</span>
          </div>
          <button
            className="sidebar__collapse"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
          >
            <Icon name="chevron" size={12} style={{ transform: collapsed ? 'rotate(180deg)' : undefined }} />
          </button>

          <nav className="sidebar__nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-item" title={n.label}>
                <Icon name={n.icon} />
                <span>{n.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar__bottom">
            <a className="nav-item" href="https://github.com" target="_blank" rel="noreferrer" title="Help">
              <Icon name="help" />
              <span>Help</span>
            </a>
            <button
              className="nav-item"
              onClick={() => window.confirm('Reset all demo data to defaults?') && resetAll()}
              title="Reset data"
            >
              <Icon name="logout" />
              <span>Reset data</span>
            </button>
            <div className="theme-toggle" role="group" aria-label="Theme">
              <button
                className={settings.theme === 'light' ? 'active' : ''}
                onClick={() => dispatch(setTheme('light'))}
                aria-label="Light theme"
              >
                <Icon name="sun" size={16} />
              </button>
              <button
                className={settings.theme === 'dark' ? 'active' : ''}
                onClick={() => dispatch(setTheme('dark'))}
                aria-label="Dark theme"
              >
                <Icon name="moon" size={16} />
              </button>
            </div>
          </div>
        </aside>
        {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}

        <main className="content">
          <div className="topbar">
            <button className="btn btn--icon menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Icon name="menu" />
            </button>
            <div className="topbar__right">
              {showSearch ? (
                <form onSubmit={onSearch} className="search-form">
                  <input
                    autoFocus
                    className="input"
                    placeholder="Search transactions…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onBlur={() => !search && setShowSearch(false)}
                  />
                </form>
              ) : (
                <button className="btn btn--icon round" onClick={() => setShowSearch(true)} aria-label="Search">
                  <Icon name="search" />
                </button>
              )}
              <div className="bell-wrap">
                <button className="btn btn--icon round" onClick={() => setShowBell((s) => !s)} aria-label="Notifications">
                  <Icon name="bell" />
                  {alerts.length > 0 && <span className="badge">{alerts.length}</span>}
                </button>
                {showBell && (
                  <div className="popover">
                    <strong>Budget alerts</strong>
                    {alerts.length === 0 && <p className="muted">All budgets are on track.</p>}
                    {alerts.map((a) => (
                      <p key={a.id} className={a.over ? 'over' : 'warn'}>
                        {a.text}
                      </p>
                    ))}
                  </div>
                )}
              </div>
              <NavLink to="/settings" className="profile">
                <span className="avatar" style={{ background: 'var(--primary)' }}>
                  {initials}
                </span>
                <span className="profile__text">
                  <strong>{settings.userName}</strong>
                  <small>{settings.email}</small>
                </span>
              </NavLink>
            </div>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
