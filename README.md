# FinSet – Budget Planner

Create budgets, track spending and compare expenses. Built with **React 18 + TypeScript (TSX) + Redux Toolkit + React Router + SCSS + Recharts**, styled after the FinSet dashboard reference.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Pages (7 routes, lazy-loaded)

| Route | What it does |
| --- | --- |
| `/` Dashboard | Summary cards, money-flow bar chart, budget donut, recent transactions, saving goals. "Manage widgets" shows/hides each block. |
| `/transactions` | Search, filter (type, category, account, month), sort, pagination, add/edit/delete, CSV export. |
| `/wallet` | Cards/accounts with balances; click one to see its activity; add/remove accounts. |
| `/goals` | Saving goals with progress, monthly-needed estimate, contributions. |
| `/budget` | Monthly limit per category, spent vs limit progress (warn at 80%, over at 100%), inline limit editing. |
| `/analytics` | Savings rate, net-savings trend, compare any two months by category. |
| `/settings` | Profile, light/dark theme, currency format, export/reset data. |

## Architecture

- `src/store/` – Redux Toolkit slices (`transactions`, `budgets`, `goals`, `accounts`, `settings`), memoised selectors (`createSelector`), typed hooks, localStorage persistence.
- `src/components/` – layout (collapsible sidebar, search, budget alerts bell), charts, modals, tables.
- `src/pages/` – one file per route.
- `src/styles/` + per-area `.scss` – CSS variables for theming, SCSS mixins for breakpoints.
- Seed data is generated deterministically for the last 12 months (`src/data/seed.ts`). Use *Reset data* in the sidebar to restore it.
# Budget-Planner
