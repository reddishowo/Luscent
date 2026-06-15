import { useSQLiteContext } from 'expo-sqlite';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, LedgerScreen, PageHeader, Pill, SectionTitle } from '@/components/ledger/ledger-ui';
import { Spacing } from '@/constants/theme';
import { currencies } from '@/features/ledger/constants';
import { formatMoney, parseAmount } from '@/features/ledger/format';
import { useTranslation } from '@/features/ledger/i18n';
import { useLedgerStore } from '@/features/ledger/store';
import type { Currency, Language, ThemeMode } from '@/features/ledger/types';
import { useTheme } from '@/hooks/use-theme';
import { useState } from 'react';

const languages: { label: string; value: Language }[] = [
  { label: 'EN', value: 'en' },
  { label: 'ID', value: 'id' },
];
const themeModes: ThemeMode[] = ['system', 'light', 'dark'];

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { settings, transactions, updateSettings } = useLedgerStore();
  const { t, themeModeLabel } = useTranslation();
  const [budget, setBudget] = useState(String(settings.monthlyBudget));

  async function setCurrency(currency: Currency) {
    await updateSettings(db, { ...settings, currency });
  }

  async function setThemeMode(themeMode: ThemeMode) {
    await updateSettings(db, { ...settings, themeMode });
  }

  async function setLanguage(language: Language) {
    await updateSettings(db, { ...settings, language });
  }

  async function saveBudget() {
    await updateSettings(db, { ...settings, monthlyBudget: parseAmount(budget) });
  }

  async function exportData() {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), transactions }, null, 2);
    await Share.share({ message: payload, title: 'Luscent export' });
  }

  return (
    <LedgerScreen>
      <PageHeader
        eyebrow={t('settings')}
        title={t('makeItYours')}
        description={t('settingsDescription')}
      />

      <View style={styles.section}>
        <SectionTitle>{t('language')}</SectionTitle>
        <Card>
          <View style={styles.wrap}>
            {languages.map((language) => (
              <Pill
                active={settings.language === language.value}
                key={language.value}
                onPress={() => setLanguage(language.value)}>
                {language.label}
              </Pill>
            ))}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>{t('currency')}</SectionTitle>
        <Card>
          <View style={styles.wrap}>
            {currencies.map((currency) => (
              <Pill
                active={settings.currency === currency}
                key={currency}
                onPress={() => setCurrency(currency)}>
                {currency}
              </Pill>
            ))}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>{t('monthlyBudget')}</SectionTitle>
        <Card style={styles.budgetCard}>
          <TextInput
            keyboardType="numeric"
            onBlur={saveBudget}
            onChangeText={setBudget}
            placeholder="4000000"
            placeholderTextColor={theme.textMuted}
            style={[styles.budgetInput, { borderColor: theme.border, color: theme.text }]}
            value={budget}
          />
          <Text style={[styles.helper, { color: theme.textSecondary }]}>
            {t('currentBudget')}: {formatMoney(settings.monthlyBudget, settings.currency)}
          </Text>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>{t('appearance')}</SectionTitle>
        <Card>
          <View style={styles.wrap}>
            {themeModes.map((mode) => (
              <Pill active={settings.themeMode === mode} key={mode} onPress={() => setThemeMode(mode)}>
                {themeModeLabel(mode)}
              </Pill>
            ))}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>{t('data')}</SectionTitle>
        <Pressable
          onPress={exportData}
          style={({ pressed }) => [
            styles.exportButton,
            { backgroundColor: theme.text, opacity: pressed ? 0.76 : 1 },
          ]}>
          <Text style={[styles.exportText, { color: theme.background }]}>{t('exportJson')}</Text>
        </Pressable>
      </View>
    </LedgerScreen>
  );
}

const styles = StyleSheet.create({
  budgetCard: {
    gap: Spacing.two,
  },
  budgetInput: {
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 20,
    fontWeight: '900',
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
  },
  exportButton: {
    alignItems: 'center',
    borderRadius: 22,
    paddingVertical: 18,
  },
  exportText: {
    fontSize: 16,
    fontWeight: '900',
  },
  helper: {
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    gap: Spacing.two,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
