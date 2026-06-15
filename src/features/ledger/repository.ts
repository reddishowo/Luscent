import type { SQLiteDatabase } from 'expo-sqlite';

import { defaultSettings } from './constants';
import type { LedgerSettings, LedgerTransaction, TransactionInput } from './types';

type TransactionRow = {
  id: number;
  amount: number;
  category: LedgerTransaction['category'];
  note: string | null;
  date: string;
  sentiment: LedgerTransaction['sentiment'];
  created_at: string;
  updated_at: string;
};

type SettingRow = {
  key: keyof LedgerSettings;
  value: string;
};

export async function getTransactions(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<TransactionRow>(
    'SELECT * FROM transactions ORDER BY date DESC, created_at DESC'
  );
  return rows.map(mapTransactionRow);
}

export async function getTransaction(db: SQLiteDatabase, id: number) {
  const row = await db.getFirstAsync<TransactionRow>('SELECT * FROM transactions WHERE id = ?', id);
  return row ? mapTransactionRow(row) : null;
}

export async function createTransaction(db: SQLiteDatabase, input: TransactionInput) {
  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO transactions
      (amount, category, note, date, sentiment, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    input.amount,
    input.category,
    normalizeNote(input.note),
    input.date,
    input.sentiment ?? null,
    now,
    now
  );

  return getTransaction(db, result.lastInsertRowId);
}

export async function updateTransaction(db: SQLiteDatabase, id: number, input: TransactionInput) {
  await db.runAsync(
    `UPDATE transactions
     SET amount = ?, category = ?, note = ?, date = ?, sentiment = ?, updated_at = ?
     WHERE id = ?`,
    input.amount,
    input.category,
    normalizeNote(input.note),
    input.date,
    input.sentiment ?? null,
    new Date().toISOString(),
    id
  );

  return getTransaction(db, id);
}

export async function deleteTransaction(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
}

export async function getSettings(db: SQLiteDatabase): Promise<LedgerSettings> {
  const rows = await db.getAllAsync<SettingRow>('SELECT key, value FROM settings');
  const settings = rows.reduce<Record<string, string>>((values, row) => {
    values[row.key] = row.value;
    return values;
  }, {});

  return {
    currency: (settings.currency as LedgerSettings['currency']) ?? defaultSettings.currency,
    language: (settings.language as LedgerSettings['language']) ?? defaultSettings.language,
    monthlyBudget: Number(settings.monthlyBudget ?? defaultSettings.monthlyBudget),
    themeMode: (settings.themeMode as LedgerSettings['themeMode']) ?? defaultSettings.themeMode,
  };
}

export async function saveSettings(db: SQLiteDatabase, settings: LedgerSettings) {
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    'currency',
    settings.currency
  );
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    'monthlyBudget',
    String(settings.monthlyBudget)
  );
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    'themeMode',
    settings.themeMode
  );
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    'language',
    settings.language
  );
}

function normalizeNote(note?: string) {
  const trimmed = note?.trim();
  return trimmed ? trimmed : null;
}

function mapTransactionRow(row: TransactionRow): LedgerTransaction {
  return {
    id: row.id,
    amount: row.amount,
    category: row.category,
    note: row.note,
    date: row.date,
    sentiment: row.sentiment,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
