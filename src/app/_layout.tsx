import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { Suspense, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import AppTabs from '@/components/app-tabs';
import { migrateLedgerDb } from '@/features/ledger/database';
import { useLedgerStore } from '@/features/ledger/store';

export default function TabLayout() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <SQLiteProvider databaseName="ledger.db" onInit={migrateLedgerDb} useSuspense>
        <LedgerShell />
      </SQLiteProvider>
    </Suspense>
  );
}

function LedgerShell() {
  const colorScheme = useColorScheme();
  const load = useLedgerStore((state) => state.load);
  const themeMode = useLedgerStore((state) => state.settings.themeMode);
  const db = useSQLiteContext();
  const effectiveScheme = themeMode === 'system' ? colorScheme : themeMode;

  useEffect(() => {
    load(db);
  }, [db, load]);

  return (
    <ThemeProvider value={effectiveScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={effectiveScheme === 'dark' ? 'light' : 'dark'} />
      <AppTabs />
    </ThemeProvider>
  );
}

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    backgroundColor: '#F8F7F4',
    flex: 1,
    justifyContent: 'center',
  },
});
