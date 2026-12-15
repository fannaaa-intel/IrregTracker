import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography, useThemeColors } from '@/theme';

import { Flower } from './Ornaments';

type Props = {
  children: string;
  /** One short, calm line under the title saying what the screen is for. */
  subtitle?: string;
};

/**
 * A main tab's large title with a small blush flower beside it (DESIGN.md §4.8), and an optional
 * muted line under it. When it scrolls away, TabScreen shows a compact copy in the top bar.
 */
export function ScreenTitle({ children, subtitle }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.block}>
      <View style={styles.row}>
        <Text
          accessibilityRole="header"
          style={[typography.largeTitle, styles.title, { color: colors.text }]}
        >
          {children}
        </Text>
        <Flower size={spacing.lg + 2} color={colors.blush} centerColor={colors.petal} />
      </View>
      {subtitle !== undefined ? (
        <Text style={[typography.body, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.xs,
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
  },
});
