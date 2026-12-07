import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';
import type { Budget, CategoryId } from '../types';
import { BUDGETS } from '../data/seed';

const slice = createSlice({
  name: 'budgets',
  initialState: BUDGETS as Budget[],
  reducers: {
    setBudget(state, action: PayloadAction<{ category: CategoryId; limit: number }>) {
      const existing = state.find((b) => b.category === action.payload.category);
      if (existing) existing.limit = action.payload.limit;
      else state.push({ id: nanoid(), ...action.payload });
    },
    removeBudget(state, action: PayloadAction<string>) {
      return state.filter((b) => b.id !== action.payload);
    },
  },
});

export const { setBudget, removeBudget } = slice.actions;
export default slice.reducer;
