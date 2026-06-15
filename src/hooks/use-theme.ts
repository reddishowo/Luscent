/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useLedgerStore } from '@/features/ledger/store';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const systemScheme = useColorScheme();
  const themeMode = useLedgerStore((state) => state.settings.themeMode);
  const scheme = themeMode === 'system' ? systemScheme : themeMode;
  const theme = scheme === 'dark' ? 'dark' : 'light';

  return Colors[theme];
}
