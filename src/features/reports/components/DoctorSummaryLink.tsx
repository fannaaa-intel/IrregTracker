import { ChevronRight, Stethoscope } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { CardHeader } from '@/components/CardHeader';
import { radius, shadow, spacing, useThemeColors } from '@/theme';

/** History: one tappable card that opens the on-screen summary for a doctor. */
export function DoctorSummaryLink({ onPress }: { onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Summary for a doctor"
      accessibilityHint="Your cycles, symptoms and notes on one screen, to show at an appointment"
      style={({ pressed }) => [
        styles.card,
        shadow.soft,
        {
          backgroundColor: pressed ? colors.surfaceTint : colors.surface,
          borderColor: colors.cardEdge,
          // A soft press, like Button (DESIGN.md §6).
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={styles.header}>
        <CardHeader
          icon={Stethoscope}
          title="Summary for a doctor"
          hint="Your cycles, symptoms and notes on one screen, to show at an appointment."
        />
      </View>
      <ChevronRight size={spacing.lg + 4} strokeWidth={1.5} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  header: {
    flex: 1,
  },
});
