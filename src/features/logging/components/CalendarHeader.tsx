import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { radius, spacing, touchTarget, typography, useThemeColors } from '@/theme';

const PILL_HEIGHT = touchTarget - spacing.sm; // 36, like a chip
const HIT_SLOP = { top: spacing.xs, bottom: spacing.xs }; // brings the target to 44

type Props = {
  title: string;
  onPrev: () => void;
  onNext: () => void;
  canGoNext: boolean;
  /** Shown only while another month is open. */
  onToday?: () => void;
};

/** Month name on the left; a "Today" pill (when away) and round arrows on the right. */
export function CalendarHeader({ title, onPrev, onNext, canGoNext, onToday }: Props) {
  const colors = useThemeColors();

  return (
    <View style={styles.header}>
      <Text
        accessibilityRole="header"
        style={[typography.heading, styles.title, { color: colors.text }]}
      >
        {title}
      </Text>
      {onToday !== undefined ? (
        <Pressable
          onPress={onToday}
          hitSlop={HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel="Back to today"
          style={({ pressed }) => [
            styles.pill,
            {
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}
        >
          <Text style={[typography.label, { color: colors.primary }]}>Today</Text>
        </Pressable>
      ) : null}
      <IconButton
        icon={ChevronLeft}
        variant="tinted"
        accessibilityLabel="Previous month"
        onPress={onPrev}
      />
      <IconButton
        icon={ChevronRight}
        variant="tinted"
        accessibilityLabel="Next month"
        onPress={onNext}
        disabled={!canGoNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.sm,
    paddingBottom: spacing.sm,
  },
  title: {
    flex: 1,
  },
  pill: {
    minHeight: PILL_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
