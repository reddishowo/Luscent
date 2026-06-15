import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInLeft, LinearTransition } from 'react-native-reanimated';

import { Card, EmptyState, LedgerScreen, PageHeader, SectionTitle } from '@/components/ledger/ledger-ui';
import { Spacing } from '@/constants/theme';
import { categoryColors } from '@/features/ledger/constants';
import { formatMoney } from '@/features/ledger/format';
import { useTranslation } from '@/features/ledger/i18n';
import {
  getCategoryShare,
  getCategoryTotals,
  getMonthlyTrend,
  getSentimentShare,
  getSentimentTotals,
} from '@/features/ledger/selectors';
import { useLedgerStore } from '@/features/ledger/store';
import { useTheme } from '@/hooks/use-theme';

export default function StatisticsScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { settings, transactions } = useLedgerStore();
  const { categoryLabel, language, sentimentLabel, t } = useTranslation();
  const trend = getMonthlyTrend(transactions, language);
  const categoryTotals = getCategoryTotals(transactions);
  const sentimentTotals = getSentimentTotals(transactions);
  const maxTrend = Math.max(...trend.map((item) => item.total), 1);
  const compact = width < 430;

  return (
    <LedgerScreen>
      <PageHeader
        eyebrow={t('stats')}
        title={t('simpleSignals')}
        description={t('statsDescription')}
      />

      <View style={styles.section}>
        <SectionTitle>{t('monthlyTrend')}</SectionTitle>
        <Card style={styles.chartCard}>
          {trend.map((item) => (
            <View key={item.key} style={[styles.barRow, compact && styles.barRowCompact]}>
              <Text style={[styles.axisLabel, { color: theme.textSecondary }]}>{item.label}</Text>
              <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
                <Animated.View
                  entering={FadeInLeft.duration(420)}
                  layout={LinearTransition.duration(220)}
                  style={[
                    styles.bar,
                    { backgroundColor: theme.text, width: `${Math.max((item.total / maxTrend) * 100, 3)}%` },
                  ]}
                />
              </View>
              <Text style={[styles.totalLabel, { color: theme.text }]}>
                {formatMoney(item.total, settings.currency)}
              </Text>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>{t('categoryBreakdown')}</SectionTitle>
        {categoryTotals.length ? (
          <Card style={styles.listCard}>
            {categoryTotals.map((item) => (
              <View key={item.category} style={[styles.breakdownRow, compact && styles.breakdownRowCompact]}>
                <View style={styles.breakdownLabelGroup}>
                  <View style={[styles.dot, { backgroundColor: categoryColors[item.category] }]} />
                  <Text style={[styles.breakdownLabel, { color: theme.text }]}>
                    {categoryLabel(item.category)}
                  </Text>
                </View>
                <Text style={[styles.breakdownValue, { color: theme.textSecondary }]}>
                  {getCategoryShare(item.category, categoryTotals)}% ·{' '}
                  {formatMoney(item.total, settings.currency)}
                </Text>
              </View>
            ))}
          </Card>
        ) : (
          <EmptyState>{t('noSpendingThisMonth')}</EmptyState>
        )}
      </View>

      <View style={styles.section}>
        <SectionTitle>{t('sentimentAnalysis')}</SectionTitle>
        {sentimentTotals.length ? (
          <Card style={styles.listCard}>
            {sentimentTotals.map((item) => (
              <View key={item.sentiment} style={[styles.breakdownRow, compact && styles.breakdownRowCompact]}>
                <Text style={[styles.breakdownLabel, { color: theme.text }]}>
                  {sentimentLabel(item.sentiment)}
                </Text>
                <Text style={[styles.breakdownValue, { color: theme.textSecondary }]}>
                  {getSentimentShare(item.sentiment, sentimentTotals)}% ·{' '}
                  {formatMoney(item.total, settings.currency)}
                </Text>
              </View>
            ))}
          </Card>
        ) : (
          <EmptyState>{t('sentimentEmpty')}</EmptyState>
        )}
      </View>
    </LedgerScreen>
  );
}

const styles = StyleSheet.create({
  axisLabel: {
    fontSize: 13,
    fontWeight: '800',
    width: 34,
  },
  bar: {
    borderRadius: 999,
    height: '100%',
  },
  barRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  barRowCompact: {
    alignItems: 'stretch',
    flexWrap: 'wrap',
  },
  breakdownLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  breakdownLabelGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  breakdownRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  breakdownRowCompact: {
    alignItems: 'flex-start',
    flexDirection: 'column',
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  chartCard: {
    gap: Spacing.three,
  },
  dot: {
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  listCard: {
    gap: Spacing.three,
  },
  section: {
    gap: Spacing.two,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
    width: 94,
  },
  track: {
    borderRadius: 999,
    flex: 1,
    height: 14,
    overflow: 'hidden',
  },
});
