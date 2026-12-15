import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, shadow, spacing, useThemeColors } from '@/theme';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * DESIGN.md §3: surface, radius lg and the soft shadow, for gentle depth. The edge is barely there
 * in light mode (the shadow lifts the card) and stays visible in dark mode, where shadows don't show.
 */
export function Card({ children, style }: Props) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        shadow.soft,
        { backgroundColor: colors.surface, borderColor: colors.cardEdge },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
