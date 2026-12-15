import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, shadow, spacing, useThemeColors } from '@/theme';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** DESIGN.md §3: surface, radius lg, 1px border and the one soft shadow, for gentle depth. */
export function Card({ children, style }: Props) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        shadow.soft,
        { backgroundColor: colors.surface, borderColor: colors.border },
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
