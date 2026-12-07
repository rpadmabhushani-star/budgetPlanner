import { useCallback } from 'react';
import { useAppSelector } from './store';
import { formatMoney } from './utils/format';

export function useMoney() {
  const currency = useAppSelector((s) => s.settings.currency);
  return useCallback(
    (v: number, cents = false) => formatMoney(v, currency, cents),
    [currency],
  );
}
