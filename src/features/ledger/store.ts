import type { SQLiteDatabase } from 'expo-sqlite';
import { create } from 'zustand';

import { defaultSettings } from './constants';
import {
  createTransaction,
  deleteTransaction,
  getSettings,
  getTransactions,
  saveSettings,
  updateTransaction,
} from './repository';
import type { LedgerSettings, LedgerTransaction, TransactionInput } from './types';

type LedgerState = {
  error: string | null;
  isReady: boolean;
  isSaving: boolean;
  settings: LedgerSettings;
  transactions: LedgerTransaction[];
  addTransaction: (db: SQLiteDatabase, input: TransactionInput) => Promise<void>;
  load: (db: SQLiteDatabase) => Promise<void>;
  removeTransaction: (db: SQLiteDatabase, id: number) => Promise<void>;
  replaceTransaction: (db: SQLiteDatabase, id: number, input: TransactionInput) => Promise<void>;
  updateSettings: (db: SQLiteDatabase, settings: LedgerSettings) => Promise<void>;
};

export const useLedgerStore = create<LedgerState>((set, get) => ({
  error: null,
  isReady: false,
  isSaving: false,
  settings: defaultSettings,
  transactions: [],

  async load(db) {
    try {
      const [transactions, settings] = await Promise.all([getTransactions(db), getSettings(db)]);
      set({ error: null, isReady: true, settings, transactions });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load Luscent', isReady: true });
    }
  },

  async addTransaction(db, input) {
    set({ isSaving: true });
    try {
      await createTransaction(db, input);
      const transactions = await getTransactions(db);
      set({ error: null, isSaving: false, transactions });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to save expense', isSaving: false });
      throw error;
    }
  },

  async replaceTransaction(db, id, input) {
    set({ isSaving: true });
    try {
      await updateTransaction(db, id, input);
      const transactions = await getTransactions(db);
      set({ error: null, isSaving: false, transactions });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update expense', isSaving: false });
      throw error;
    }
  },

  async removeTransaction(db, id) {
    const previous = get().transactions;
    set({ transactions: previous.filter((transaction) => transaction.id !== id) });
    try {
      await deleteTransaction(db, id);
      const transactions = await getTransactions(db);
      set({ error: null, transactions });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete expense',
        transactions: previous,
      });
      throw error;
    }
  },

  async updateSettings(db, settings) {
    set({ settings });
    try {
      await saveSettings(db, settings);
      set({ error: null });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to save settings',
      });
      throw error;
    }
  },
}));
