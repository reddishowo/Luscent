import { categories, sentiments } from './constants';
import { isCurrentMonth, monthKey, parseLocalDate } from './format';
import type { Category, Language, LedgerTransaction, Sentiment } from './types';

export function getCurrentMonthTransactions(transactions: LedgerTransaction[]) {
  return transactions.filter((transaction) => isCurrentMonth(transaction.date));
}

export function getMonthlyTotal(transactions: LedgerTransaction[]) {
  return getCurrentMonthTransactions(transactions).reduce(
    (sum, transaction) => sum + transaction.amount,
    0
  );
}

export function getRecentTransactions(transactions: LedgerTransaction[], limit = 3) {
  return [...transactions]
    .sort((left, right) => {
      if (left.date === right.date) {
        return right.createdAt.localeCompare(left.createdAt);
      }
      return right.date.localeCompare(left.date);
    })
    .slice(0, limit);
}

export function getCategoryTotals(transactions: LedgerTransaction[]) {
  const currentMonth = getCurrentMonthTransactions(transactions);
  const totals = categories.map((category) => ({
    category,
    total: currentMonth
      .filter((transaction) => transaction.category === category)
      .reduce((sum, transaction) => sum + transaction.amount, 0),
  }));

  return totals.filter((item) => item.total > 0).sort((left, right) => right.total - left.total);
}

export function getSentimentTotals(transactions: LedgerTransaction[]) {
  const currentMonth = getCurrentMonthTransactions(transactions);
  return sentiments
    .map((sentiment) => ({
      sentiment,
      total: currentMonth
        .filter((transaction) => transaction.sentiment === sentiment)
        .reduce((sum, transaction) => sum + transaction.amount, 0),
    }))
    .filter((item) => item.total > 0)
    .sort((left, right) => right.total - left.total);
}

export function getMonthlyTrend(transactions: LedgerTransaction[], language: Language = 'en') {
  const months = getCurrentAndPreviousMonthKeys();
  return months.map((key) => ({
    key,
    label: new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      year: 'numeric',
    }).format(parseLocalDate(`${key}-01`)),
    total: transactions
      .filter((transaction) => monthKey(transaction.date) === key)
      .reduce((sum, transaction) => sum + transaction.amount, 0),
  }));
}

export function getCategoryShare(
  category: Category,
  categoryTotals: ReturnType<typeof getCategoryTotals>
) {
  const total = categoryTotals.reduce((sum, item) => sum + item.total, 0);
  const match = categoryTotals.find((item) => item.category === category);
  return total > 0 && match ? Math.round((match.total / total) * 100) : 0;
}

export function getSentimentShare(
  sentiment: Sentiment,
  sentimentTotals: ReturnType<typeof getSentimentTotals>
) {
  const total = sentimentTotals.reduce((sum, item) => sum + item.total, 0);
  const match = sentimentTotals.find((item) => item.sentiment === sentiment);
  return total > 0 && match ? Math.round((match.total / total) * 100) : 0;
}

function getCurrentAndPreviousMonthKeys() {
  const current = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(current.getFullYear(), current.getMonth() - index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
}
