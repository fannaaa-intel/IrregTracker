import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, typography, useThemeColors } from '@/theme';

const BADGE = spacing.xxl; // 32
const ICON = spacing.lg + 2; // 18

type Props = {
  title: string;
  icon: LucideIcon;
  /** One short muted line under the title. */
  hint?: string;
  /** Something on the right, e.g. a count. */
  trailing?: ReactNode;
};

/** A card's title row: a round tinted icon badge, the title and an optional hint (DESIGN.md §5). */
export function CardHeader({ title, icon: Icon, hint, trailing }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.head}>
      <View
        style={[styles.badge, { backgroundColor: colors.surfaceTint }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Icon size={ICON} strokeWidth={1.75} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
          {title}
        </Text>
        {hint !== undefined ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>{hint}</Text>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
