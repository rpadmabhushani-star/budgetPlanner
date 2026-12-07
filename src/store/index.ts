import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import transactions from './transactionsSlice';
import budgets from './budgetsSlice';
import goals from './goalsSlice';
import accounts from './accountsSlice';
import settings from './settingsSlice';

const KEY = 'finset-budget-planner-v1';

const rootReducer = combineReducers({ transactions, budgets, goals, accounts, settings });

function load(): Partial<ReturnType<typeof rootReducer>> | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: load(),
});

store.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store.getState()));
  } catch {
    /* storage unavailable */
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export function resetAll() {
  localStorage.removeItem(KEY);
  window.location.reload();
}
