import { StyleSheet, Text, View } from 'react-native';

import { TitleMark } from '@/features/seasonal/components/TitleMark';
import { spacing, typography, useThemeColors } from '@/theme';

type Props = {
  children: string;
  /** One short, calm line under the title saying what the screen is for. */
  subtitle?: string;
};

/**
 * A main tab's large title with a small blush flower beside it (DESIGN.md §4.8; a turning
 * snowflake in the holiday look), and an optional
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
        <TitleMark size={spacing.lg + 2} />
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
