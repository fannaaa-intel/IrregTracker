import { StyleSheet, Text, View } from 'react-native';

import { radius, shadow, spacing, typography, useThemeColors } from '@/theme';

import type { CycleSummary } from '../summary';

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        styles.tile,
        shadow.soft,
        { backgroundColor: colors.surface, borderColor: colors.cardEdge },
      ]}
      accessible
      accessibilityLabel={`${label}: ${value} ${unit}`}
    >
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={[typography.title, styles.value, { color: colors.text }]}>{value}</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{unit}</Text>
      </View>
    </View>
  );
}

/**
 * Median / range / period length, from the counted cycles (PLAN.md §7), as three small tiles
 * with big numbers. They wrap onto more lines with large text instead of squeezing.
 */
export function StatsRow({ summary }: { summary: CycleSummary }) {
  const colors = useThemeColors();
  const cycles = summary.count === 1 ? 'cycle' : 'cycles';

  return (
    <View style={styles.block}>
      <View style={styles.row}>
        <Stat label="Typical cycle" value={`${summary.typical}`} unit="days" />
        <Stat label="Range" value={`${summary.shortest}–${summary.longest}`} unit="days" />
        <Stat label="Typical period" value={`${summary.typicalPeriod}`} unit="days" />
      </View>
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        From your last {summary.count} {cycles}. Cycle length varies by {summary.variation}{' '}
        {summary.variation === 1 ? 'day' : 'days'}.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    flexGrow: 1,
    flexBasis: spacing.xxxl + spacing.xxl, // 80: three across even at 320 pt; wraps with large text
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  value: {
    fontVariant: ['tabular-nums'],
  },
});
