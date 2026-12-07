import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';
import type { Transaction } from '../types';
import { buildSeedTransactions } from '../data/seed';

const initialState: Transaction[] = buildSeedTransactions();

const slice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    addTransaction: {
      reducer(state, action: PayloadAction<Transaction>) {
        state.unshift(action.payload);
        state.sort((a, b) => b.date.localeCompare(a.date));
      },
      prepare(tx: Omit<Transaction, 'id'>) {
        return { payload: { ...tx, id: nanoid() } };
      },
    },
    updateTransaction(state, action: PayloadAction<Transaction>) {
      const i = state.findIndex((t) => t.id === action.payload.id);
      if (i >= 0) state[i] = action.payload;
      state.sort((a, b) => b.date.localeCompare(a.date));
    },
    deleteTransaction(state, action: PayloadAction<string>) {
      return state.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addTransaction, updateTransaction, deleteTransaction } = slice.actions;
export default slice.reducer;
