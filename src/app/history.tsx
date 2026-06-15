import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Alert, Platform, StyleSheet, TextInput, View } from 'react-native';

import { Card, EmptyState, LedgerScreen, PageHeader, SectionTitle, TransactionRow } from '@/components/ledger/ledger-ui';
import { Spacing } from '@/constants/theme';
import { groupTransactionsByRelativeDate } from '@/features/ledger/format';
import { useTranslation } from '@/features/ledger/i18n';
import { useLedgerStore } from '@/features/ledger/store';
import { useTheme } from '@/hooks/use-theme';

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const { removeTransaction, settings, transactions } = useLedgerStore();
  const [query, setQuery] = useState('');
  const { categoryLabel, language, sentimentLabel, t } = useTranslation();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return transactions;
    }
    return transactions.filter((transaction) =>
      [
        transaction.category,
        categoryLabel(transaction.category),
        transaction.note,
        transaction.sentiment,
        transaction.sentiment ? sentimentLabel(transaction.sentiment) : null,
      ]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(needle))
    );
  }, [categoryLabel, query, sentimentLabel, transactions]);

  const groups = groupTransactionsByRelativeDate(
    filtered,
    { lastWeek: t('lastWeek'), today: t('today'), yesterday: t('yesterday') },
    language
  );

  async function deleteTransaction(id: number) {
    try {
      await removeTransaction(db, id);
    } catch {
      Alert.alert(t('couldNotDeleteExpense'), t('pleaseTryAgain'));
    }
  }

  function confirmDelete(id: number) {
    if (Platform.OS === 'web') {
      const confirmed =
        typeof window === 'undefined' || window.confirm(t('deleteExpenseWeb'));
      if (confirmed) {
        deleteTransaction(id);
      }
      return;
    }

    Alert.alert(t('deleteExpense'), t('thisCannotBeUndone'), [
      { style: 'cancel', text: 'Cancel' },
      { onPress: () => deleteTransaction(id), style: 'destructive', text: t('delete') },
    ]);
  }

  return (
    <LedgerScreen>
      <PageHeader
        eyebrow={t('history')}
        title={t('spendingJournal')}
        description={t('spendingJournalDescription')}
      />

      <TextInput
        onChangeText={setQuery}
        placeholder={t('searchPlaceholder')}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.searchInput,
          { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text },
        ]}
        value={query}
      />

      {Object.entries(groups).length ? (
        Object.entries(groups).map(([label, items]) => (
          <View key={label} style={styles.section}>
            <SectionTitle>{label}</SectionTitle>
            <Card>
              {items.map((transaction) => (
                <TransactionRow
                  currency={settings.currency}
                  key={transaction.id}
                  onDelete={() => confirmDelete(transaction.id)}
                  onEdit={() =>
                    router.push({ pathname: '/add', params: { id: String(transaction.id) } })
                  }
                  transaction={transaction}
                />
              ))}
            </Card>
          </View>
        ))
      ) : (
        <EmptyState>{t('noMatchingTransactions')}</EmptyState>
      )}
    </LedgerScreen>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    borderRadius: 20,
    borderWidth: 1,
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: Spacing.three,
    paddingVertical: 16,
  },
  section: {
    gap: Spacing.two,
  },
});
