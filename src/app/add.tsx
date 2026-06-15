import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Card, LedgerScreen, PageHeader, Pill, SectionTitle } from '@/components/ledger/ledger-ui';
import { Spacing } from '@/constants/theme';
import { categories, sentiments } from '@/features/ledger/constants';
import { parseAmount, todayIso } from '@/features/ledger/format';
import { useTranslation } from '@/features/ledger/i18n';
import { useLedgerStore } from '@/features/ledger/store';
import type {
  Category,
  Currency,
  LedgerTransaction,
  Sentiment,
  TransactionInput,
} from '@/features/ledger/types';
import { useTheme } from '@/hooks/use-theme';

export default function AddExpenseScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editingId = params.id ? Number(params.id) : null;
  const { addTransaction, isSaving, replaceTransaction, settings, transactions } = useLedgerStore();
  const { t } = useTranslation();
  const existing = useMemo(
    () => transactions.find((transaction) => transaction.id === editingId),
    [editingId, transactions]
  );

  if (editingId && !existing) {
    return (
      <LedgerScreen>
        <PageHeader
          eyebrow={t('editEntry')}
          title={t('loadingSpend')}
          description={t('lookingUpTransaction')}
        />
      </LedgerScreen>
    );
  }

  return (
    <ExpenseForm
      addTransaction={addTransaction}
      db={db}
      editingId={editingId}
      existing={existing ?? null}
      isSaving={isSaving}
      key={editingId ? `edit-${editingId}` : 'new'}
      replaceTransaction={replaceTransaction}
      router={router}
      settingsCurrency={settings.currency}
    />
  );
}

function ExpenseForm({
  addTransaction,
  db,
  editingId,
  existing,
  isSaving,
  replaceTransaction,
  router,
  settingsCurrency,
}: {
  addTransaction: (db: SQLiteDatabase, input: TransactionInput) => Promise<void>;
  db: SQLiteDatabase;
  editingId: number | null;
  existing: LedgerTransaction | null;
  isSaving: boolean;
  replaceTransaction: (db: SQLiteDatabase, id: number, input: TransactionInput) => Promise<void>;
  router: ReturnType<typeof useRouter>;
  settingsCurrency: Currency;
}) {
  const theme = useTheme();
  const { categoryLabel, language, sentimentLabel, t } = useTranslation();
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'Food');
  const [date, setDate] = useState(existing?.date ?? todayIso());
  const [note, setNote] = useState(existing?.note ?? '');
  const [sentiment, setSentiment] = useState<Sentiment | null>(existing?.sentiment ?? null);

  async function handleSave() {
    const parsedAmount = parseAmount(amount);
    if (parsedAmount <= 0) {
      Alert.alert(t('amount'), t('enterAmountBeforeSaving'));
      return;
    }

    const input = { amount: parsedAmount, category, date, note, sentiment };

    if (editingId) {
      await replaceTransaction(db, editingId, input);
      router.replace('/history');
      return;
    }

    await addTransaction(db, input);
    setAmount('');
    setNote('');
    setCategory('Food');
    setSentiment(null);
    setDate(todayIso());
    router.replace('/');
  }

  return (
    <LedgerScreen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.stack}>
          <PageHeader
            eyebrow={editingId ? t('editEntry') : t('newExpense')}
            title={editingId ? t('updateSpend') : t('recordSpend')}
            description={t('transactionFormDescription')}
          />

          <Card style={styles.formCard}>
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>{t('amount')}</Text>
              <TextInput
                keyboardType="numeric"
                onChangeText={setAmount}
                placeholder="25000"
                placeholderTextColor={theme.textMuted}
                style={[styles.amountInput, { color: theme.text }]}
                value={amount}
              />
              <Text style={[styles.helper, { color: theme.textMuted }]}>
                {t('savingIn')} {settingsCurrency}
              </Text>
            </View>

            <View style={styles.field}>
              <SectionTitle>{t('category')}</SectionTitle>
              <View style={styles.wrap}>
                {categories.map((item) => (
                  <Pill active={category === item} key={item} onPress={() => setCategory(item)}>
                    {categoryLabel(item)}
                  </Pill>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>{t('note')}</Text>
              <TextInput
                onChangeText={setNote}
                placeholder={language === 'id' ? 'Kopi, makan siang, tiket kereta' : 'Coffee, lunch, train ticket'}
                placeholderTextColor={theme.textMuted}
                style={[styles.textInput, { borderColor: theme.border, color: theme.text }]}
                value={note}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>{t('date')}</Text>
              <TextInput
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textMuted}
                style={[styles.textInput, { borderColor: theme.border, color: theme.text }]}
                value={date}
              />
            </View>

            <View style={styles.field}>
              <SectionTitle>{t('purchaseFeeling')}</SectionTitle>
              <View style={styles.wrap}>
                {sentiments.map((item) => (
                  <Pill
                    active={sentiment === item}
                    key={item}
                    onPress={() => setSentiment(sentiment === item ? null : item)}>
                    {sentimentLabel(item)}
                  </Pill>
                ))}
              </View>
            </View>
          </Card>

          <Pressable
            disabled={isSaving}
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: theme.text, opacity: pressed || isSaving ? 0.7 : 1 },
            ]}>
            <Text style={[styles.saveButtonText, { color: theme.background }]}>
              {isSaving ? t('saving') : editingId ? t('saveChanges') : t('saveExpense')}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </LedgerScreen>
  );
}

const styles = StyleSheet.create({
  amountInput: {
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 0,
    paddingVertical: 0,
  },
  field: {
    gap: Spacing.two,
  },
  formCard: {
    gap: Spacing.four,
  },
  helper: {
    fontSize: 13,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  saveButton: {
    alignItems: 'center',
    borderRadius: 22,
    paddingVertical: 18,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '900',
  },
  stack: {
    gap: Spacing.four,
  },
  textInput: {
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
