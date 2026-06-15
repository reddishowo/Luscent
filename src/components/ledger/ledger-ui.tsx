import type { ReactNode } from 'react';
import {
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { formatMoney, shortDate } from '@/features/ledger/format';
import { useTranslation } from '@/features/ledger/i18n';
import type { Currency, LedgerTransaction } from '@/features/ledger/types';
import { useTheme } from '@/hooks/use-theme';

export function LedgerScreen({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 380 ? Spacing.two : Spacing.three;
  const topPadding =
    Platform.OS === 'android' ? insets.top + Spacing.four : Math.max(insets.top, Spacing.three);

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingHorizontal: horizontalPadding,
          paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
          paddingTop: topPadding,
        },
      ]}>
      <Animated.View entering={FadeInDown.duration(360).springify()} style={styles.inner}>
        {children}
      </Animated.View>
    </ScrollView>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  return (
    <Animated.View entering={FadeIn.duration(260)} style={styles.header}>
      {eyebrow ? <Text style={[styles.eyebrow, { color: theme.textMuted }]}>{eyebrow}</Text> : null}
      <Text style={[styles.title, width < 380 && styles.titleCompact, { color: theme.text }]}>
        {title}
      </Text>
      {description ? (
        <Text style={[styles.description, { color: theme.textSecondary }]}>{description}</Text>
      ) : null}
    </Animated.View>
  );
}

export function SectionTitle({ action, children }: { action?: ReactNode; children: ReactNode }) {
  const theme = useTheme();

  return (
    <View style={styles.sectionTitleRow}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>{children}</Text>
      {action}
    </View>
  );
}

export function Card({
  children,
  style,
  elevated = false,
}: {
  children: ReactNode;
  elevated?: boolean;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  return (
    <Animated.View
      entering={FadeInDown.duration(320).springify()}
      layout={LinearTransition.springify().damping(18)}
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
        elevated && styles.elevated,
        style,
      ]}>
      {children}
    </Animated.View>
  );
}

export function Pill({
  children,
  active,
  onPress,
}: {
  active?: boolean;
  children: ReactNode;
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: active ? theme.text : theme.backgroundElement,
          opacity: pressed ? 0.72 : 1,
        },
      ]}>
      <Text style={[styles.pillText, { color: active ? theme.background : theme.text }]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function TransactionRow({
  currency,
  onDelete,
  onEdit,
  transaction,
}: {
  currency: Currency;
  onDelete?: () => void;
  onEdit?: () => void;
  transaction: LedgerTransaction;
}) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 430;
  const { categoryLabel, language, sentimentLabel, t } = useTranslation();

  return (
    <Animated.View
      entering={FadeInDown.duration(260).springify()}
      exiting={FadeOutLeft.duration(180)}
      layout={LinearTransition.springify().damping(18)}
      style={[
        styles.transactionRow,
        isCompact && styles.transactionRowCompact,
        { borderColor: theme.border },
      ]}>
      <View style={styles.transactionMain}>
        <Text style={[styles.transactionTitle, { color: theme.text }]}>
          {transaction.note || transaction.category}
        </Text>
        <Text style={[styles.transactionMeta, { color: theme.textSecondary }]}>
          {categoryLabel(transaction.category)} · {shortDate(transaction.date, language)}
          {transaction.sentiment ? ` · ${sentimentLabel(transaction.sentiment)}` : ''}
        </Text>
      </View>
      <View style={[styles.transactionAmountGroup, isCompact && styles.transactionAmountGroupCompact]}>
        <Text style={[styles.transactionAmount, { color: theme.text }]}>
          {formatMoney(transaction.amount, currency)}
        </Text>
        {onEdit || onDelete ? (
          <View style={styles.rowActions}>
            {onEdit ? <ActionText onPress={onEdit}>{t('edit')}</ActionText> : null}
            {onDelete ? <ActionText destructive onPress={onDelete}>{t('delete')}</ActionText> : null}
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <Card>
      <Text style={[styles.emptyText, { color: theme.textSecondary }]}>{children}</Text>
    </Card>
  );
}

function ActionText({
  children,
  destructive,
  onPress,
}: {
  children: ReactNode;
  destructive?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <View
        style={[
          styles.actionButton,
          { backgroundColor: destructive ? `${theme.danger}1A` : theme.backgroundElement },
        ]}>
        <Text style={[styles.actionText, { color: destructive ? theme.danger : theme.accent }]}>
        {children}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.three,
  },
  content: {
    alignItems: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { height: 16, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  eyebrow: {
    fontFamily: Fonts.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  header: {
    gap: Spacing.one,
  },
  inner: {
    gap: Spacing.four,
    maxWidth: MaxContentWidth,
    width: '100%',
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  rowActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'flex-end',
  },
  scroll: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 0,
  },
  titleCompact: {
    fontSize: 31,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'right',
  },
  transactionAmountGroup: {
    alignItems: 'flex-end',
    gap: 6,
  },
  transactionAmountGroupCompact: {
    alignItems: 'flex-start',
    width: '100%',
  },
  transactionMain: {
    flex: 1,
    gap: 4,
    paddingRight: Spacing.two,
  },
  transactionMeta: {
    fontSize: 13,
    lineHeight: 18,
  },
  transactionRow: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingVertical: 14,
  },
  transactionRowCompact: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: Spacing.two,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
});
