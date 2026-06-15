import type { SQLiteDatabase } from 'expo-sqlite';

import { defaultSettings } from './constants';

const DATABASE_VERSION = 3;

export async function migrateLedgerDb(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY NOT NULL,
      amount INTEGER NOT NULL,
      category TEXT NOT NULL,
      note TEXT,
      date TEXT NOT NULL,
      sentiment TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  await db.runAsync(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
    'currency',
    defaultSettings.currency
  );
  await db.runAsync(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
    'monthlyBudget',
    String(defaultSettings.monthlyBudget)
  );
  await db.runAsync(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
    'themeMode',
    defaultSettings.themeMode
  );
  await db.runAsync(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
    'language',
    defaultSettings.language
  );

  if (currentVersion < 2) {
    await deleteStarterTransactions(db);
  }

  if (currentVersion < 3) {
    await db.runAsync(
      'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      'language',
      defaultSettings.language
    );
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

async function deleteStarterTransactions(db: SQLiteDatabase) {
  await db.execAsync(`
    DELETE FROM transactions
    WHERE id IN (1, 2, 3, 4, 5)
      AND (
        (amount = 25000 AND category = 'Food' AND note = 'Coffee' AND sentiment = 'Satisfied')
        OR (amount = 45000 AND category = 'Food' AND note = 'Lunch' AND sentiment = 'Worth It')
        OR (amount = 100000 AND category = 'Transport' AND note = 'Fuel' AND sentiment IS NULL)
        OR (amount = 300000 AND category = 'Shopping' AND note = 'Headphones' AND sentiment = 'Regret')
        OR (amount = 120000 AND category = 'Education' AND note = 'Course material' AND sentiment = 'Worth It')
      );
  `);
}
