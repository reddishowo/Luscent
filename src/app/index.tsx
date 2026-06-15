import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Card, EmptyState, LedgerScreen, PageHeader, SectionTitle, TransactionRow } from '@/components/ledger/ledger-ui';
import { Spacing } from '@/constants/theme';
import { formatMoney, formatMonth } from '@/features/ledger/format';
import { useTranslation } from '@/features/ledger/i18n';
import { getMonthlyTotal, getRecentTransactions } from '@/features/ledger/selectors';
import { useLedgerStore } from '@/features/ledger/store';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { settings, transactions } = useLedgerStore();
  const { language, t } = useTranslation();
  const spent = getMonthlyTotal(transactions);
  const remaining = settings.monthlyBudget - spent;
  const recent = getRecentTransactions(transactions);
  const compact = width < 390;

  return (
    <LedgerScreen>
      <PageHeader
        eyebrow={formatMonth(new Date(), language)}
        title="Luscent"
        description={t('motto')}
      />

      <Card elevated style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>{t('spent')}</Text>
          <Text style={[styles.summaryValue, compact && styles.summaryValueCompact, { color: theme.text }]}>
            {formatMoney(spent, settings.currency)}
          </Text>
        </View>
        <View style={[styles.metricsGrid, compact && styles.metricsGridCompact]}>
          <Metric label={t('budget')} value={formatMoney(settings.monthlyBudget, settings.currency)} />
          <Metric
            label={remaining >= 0 ? t('remaining') : t('overBudget')}
            value={formatMoney(Math.abs(remaining), settings.currency)}
            tone={remaining >= 0 ? 'positive' : 'danger'}
          />
        </View>
      </Card>

      <Link href="/add" asChild>
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: theme.text, opacity: pressed ? 0.78 : 1 },
          ]}>
          <Text style={[styles.addButtonText, { color: theme.background }]}>{t('addExpense')}</Text>
        </Pressable>
      </Link>

      <View style={styles.section}>
        <SectionTitle
          action={
            <Link href="/history" asChild>
              <Pressable hitSlop={8}>
                <Text style={[styles.inlineLink, { color: theme.accent }]}>{t('viewAll')}</Text>
              </Pressable>
            </Link>
          }>
          {t('recentTransactions')}
        </SectionTitle>
        <Card>
          {recent.length ? (
            recent.map((transaction, index) => (
              <View key={transaction.id} style={index === recent.length - 1 && styles.lastRow}>
                <TransactionRow currency={settings.currency} transaction={transaction} />
              </View>
            ))
          ) : (
            <EmptyState>{t('noExpensesYet')}</EmptyState>
          )}
        </Card>
      </View>
    </LedgerScreen>
  );
}

function Metric({
  label,
  tone,
  value,
}: {
  label: string;
  tone?: 'positive' | 'danger';
  value: string;
}) {
  const theme = useTheme();
  const color = tone === 'positive' ? theme.positive : tone === 'danger' ? theme.danger : theme.text;
  return (
    <View style={[styles.metric, { backgroundColor: theme.backgroundElement }]}>
      <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    borderRadius: 22,
    paddingVertical: 18,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '900',
  },
  inlineLink: {
    fontSize: 13,
    fontWeight: '800',
  },
  lastRow: {
    marginBottom: -14,
  },
  metric: {
    borderRadius: 18,
    flex: 1,
    gap: 6,
    padding: Spacing.three,
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  metricsGridCompact: {
    flexDirection: 'column',
  },
  metricValue: {
    fontSize: 17,
    fontWeight: '900',
  },
  section: {
    gap: Spacing.two,
  },
  summaryCard: {
    gap: Spacing.four,
  },
  summaryLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  summaryTop: {
    gap: Spacing.one,
  },
  summaryValue: {
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 0,
  },
  summaryValueCompact: {
    fontSize: 34,
  },
});
