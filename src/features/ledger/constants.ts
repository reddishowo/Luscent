import type { Category, Currency, LedgerSettings, Sentiment } from './types';

export const categories: Category[] = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Education',
  'Health',
  'Other',
];

export const sentiments: Sentiment[] = ['Satisfied', 'Worth It', 'Impulse Buy', 'Regret'];

export const currencies: Currency[] = ['IDR', 'USD', 'SGD'];

export const defaultSettings: LedgerSettings = {
  currency: 'IDR',
  language: 'en',
  monthlyBudget: 4000000,
  themeMode: 'system',
};

export const categoryColors: Record<Category, string> = {
  Food: '#EF4444',
  Transport: '#3B82F6',
  Shopping: '#A855F7',
  Bills: '#F59E0B',
  Entertainment: '#EC4899',
  Education: '#10B981',
  Health: '#14B8A6',
  Other: '#64748B',
};
