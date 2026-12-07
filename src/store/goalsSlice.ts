import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';
import type { Goal } from '../types';
import { GOALS } from '../data/seed';

const slice = createSlice({
  name: 'goals',
  initialState: GOALS as Goal[],
  reducers: {
    addGoal: {
      reducer(state, action: PayloadAction<Goal>) {
        state.push(action.payload);
      },
      prepare(g: Omit<Goal, 'id'>) {
        return { payload: { ...g, id: nanoid() } };
      },
    },
    contribute(state, action: PayloadAction<{ id: string; amount: number }>) {
      const g = state.find((x) => x.id === action.payload.id);
      if (g) g.saved = Math.max(0, Math.min(g.target, g.saved + action.payload.amount));
    },
    deleteGoal(state, action: PayloadAction<string>) {
      return state.filter((g) => g.id !== action.payload);
    },
  },
});

export const { addGoal, contribute, deleteGoal } = slice.actions;
export default slice.reducer;
