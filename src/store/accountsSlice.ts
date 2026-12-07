import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';
import type { Account } from '../types';
import { ACCOUNTS } from '../data/seed';

const slice = createSlice({
  name: 'accounts',
  initialState: ACCOUNTS as Account[],
  reducers: {
    addAccount: {
      reducer(state, action: PayloadAction<Account>) {
        state.push(action.payload);
      },
      prepare(a: Omit<Account, 'id'>) {
        return { payload: { ...a, id: nanoid() } };
      },
    },
    deleteAccount(state, action: PayloadAction<string>) {
      return state.filter((a) => a.id !== action.payload);
    },
  },
});

export const { addAccount, deleteAccount } = slice.actions;
export default slice.reducer;
