import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Settings, WidgetId } from '../types';

const initialState: Settings = {
  theme: 'light',
  currency: 'USD',
  userName: 'Adaline Lively',
  email: 'adalineal@gmail.com',
  widgets: { stats: true, moneyFlow: true, budget: true, transactions: true, goals: true },
};

const slice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<Settings['theme']>) {
      state.theme = action.payload;
    },
    setCurrency(state, action: PayloadAction<Settings['currency']>) {
      state.currency = action.payload;
    },
    setProfile(state, action: PayloadAction<{ userName: string; email: string }>) {
      state.userName = action.payload.userName;
      state.email = action.payload.email;
    },
    toggleWidget(state, action: PayloadAction<WidgetId>) {
      state.widgets[action.payload] = !state.widgets[action.payload];
    },
  },
});

export const { setTheme, setCurrency, setProfile, toggleWidget } = slice.actions;
export default slice.reducer;
