import type { Currency, Language, LedgerTransaction } from './types';

const currencyLocales: Record<Currency, string> = {
  IDR: 'id-ID',
  USD: 'en-US',
  SGD: 'en-SG',
};

export function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat(currencyLocales[currency], {
    currency,
    maximumFractionDigits: currency === 'IDR' ? 0 : 2,
    minimumFractionDigits: 0,
    style: 'currency',
  }).format(amount);
}

export function formatMonth(date = new Date(), language: Language = 'en') {
  return new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function monthKey(date: string) {
  return date.slice(0, 7);
}

export function isCurrentMonth(date: string) {
  return monthKey(date) === monthKey(todayIso());
}

export function shortDate(date: string, language: Language = 'en') {
  return new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
  }).format(
    parseLocalDate(date)
  );
}

export function parseAmount(value: string) {
  const normalized = value.replace(/[^\d.]/g, '');
  const amount = Number(normalized);
  return Number.isFinite(amount) ? Math.round(amount) : 0;
}

export function groupTransactionsByRelativeDate(
  transactions: LedgerTransaction[],
  labels = { today: 'Today', yesterday: 'Yesterday', lastWeek: 'Last Week' },
  language: Language = 'en'
) {
  const now = parseLocalDate(todayIso()).getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  return transactions.reduce<Record<string, LedgerTransaction[]>>((groups, transaction) => {
    const diff = Math.floor((now - parseLocalDate(transaction.date).getTime()) / oneDay);
    let label = shortDate(transaction.date, language);

    if (diff === 0) {
      label = labels.today;
    } else if (diff === 1) {
      label = labels.yesterday;
    } else if (diff > 1 && diff < 7) {
      label = labels.lastWeek;
    }

    groups[label] = [...(groups[label] ?? []), transaction];
    return groups;
  }, {});
}

export function parseLocalDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}
