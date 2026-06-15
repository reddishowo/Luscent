export type Category =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Bills'
  | 'Entertainment'
  | 'Education'
  | 'Health'
  | 'Other';

export type Sentiment = 'Satisfied' | 'Worth It' | 'Impulse Buy' | 'Regret';

export type Currency = 'IDR' | 'USD' | 'SGD';

export type ThemeMode = 'system' | 'light' | 'dark';

export type Language = 'en' | 'id';

export type LedgerTransaction = {
  id: number;
  amount: number;
  category: Category;
  note: string | null;
  date: string;
  sentiment: Sentiment | null;
  createdAt: string;
  updatedAt: string;
};

export type TransactionInput = {
  amount: number;
  category: Category;
  note?: string;
  date: string;
  sentiment?: Sentiment | null;
};

export type LedgerSettings = {
  currency: Currency;
  language: Language;
  monthlyBudget: number;
  themeMode: ThemeMode;
};
