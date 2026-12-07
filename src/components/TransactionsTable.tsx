import { categoryMap } from '../data/seed';
import type { Transaction } from '../types';
import { formatDate } from '../utils/format';
import { useMoney } from '../hooks';
import Icon from './Icon';

const COLORS = ['#7c6cf6', '#f0a6ca', '#6ec9b4', '#f2b872', '#2b2b3a', '#8b8b9a'];
export function payeeColor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

export default function TransactionsTable({
  rows,
  onEdit,
  onDelete,
}: {
  rows: Transaction[];
  onEdit?: (t: Transaction) => void;
  onDelete?: (t: Transaction) => void;
}) {
  const money = useMoney();
  if (rows.length === 0) return <div className="empty">No transactions found.</div>;

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th className="num">Amount</th>
            <th>Payment name</th>
            <th>Method</th>
            <th>Category</th>
            {(onEdit || onDelete) && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <td>{formatDate(t.date)}</td>
              <td className="num" style={{ color: t.type === 'income' ? 'var(--green)' : undefined }}>
                {t.type === 'income' ? '+' : '-'} {money(t.amount, t.amount % 1 !== 0)}
              </td>
              <td>
                <span className="payee">
                  <span className="avatar" style={{ background: payeeColor(t.payee) }}>
                    {t.payee[0]?.toUpperCase()}
                  </span>
                  {t.payee}
                </span>
              </td>
              <td>{t.method}</td>
              <td>{categoryMap[t.category]?.label ?? t.category}</td>
              {(onEdit || onDelete) && (
                <td className="num" style={{ whiteSpace: 'nowrap' }}>
                  {onEdit && (
                    <button className="btn btn--icon btn--sm" onClick={() => onEdit(t)} aria-label="Edit">
                      <Icon name="edit" size={14} />
                    </button>
                  )}{' '}
                  {onDelete && (
                    <button className="btn btn--icon btn--sm btn--danger" onClick={() => onDelete(t)} aria-label="Delete">
                      <Icon name="trash" size={14} />
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
