import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { radius, typography, useThemeColors } from '@/theme';

import { CalendarDay, DAY_CIRCLE, DAY_TOP_PADDING } from '../../logging/components/CalendarDay';
import { fertileSegments, weekdayInitials, windowSegments } from '../../logging/logic';
import type { StripDay } from '../week';

type Props = {
  days: StripDay[];
  /** Past days and today open the day editor; future days can't be logged. */
  onDayPress: (date: string) => void;
};

/**
 * Home: three days on each side of today, drawn exactly like the calendar (flow fill and
 * droplets, dashed likely window, soft fertile band, today ring), so yesterday is one tap away.
 */
export function WeekStrip({ days, onDayPress }: Props) {
  const colors = useThemeColors();
  const initials = weekdayInitials();

  return (
    <Card style={styles.card}>
      <View
        style={styles.row}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {days.map((day) => (
          <Text
            key={day.date}
            style={[
              typography.caption,
              styles.weekday,
              { color: day.isToday ? colors.primary : colors.textMuted },
            ]}
          >
            {initials[day.weekday]}
          </Text>
        ))}
      </View>
      <View style={styles.row}>
        {fertileSegments(days).map(({ from, to }) => (
          <View
            key={`f${from}`}
            pointerEvents="none"
            style={[
              styles.band,
              styles.fertileBand,
              {
                backgroundColor: colors.fertile,
                left: `${(from / 7) * 100}%`,
                width: `${((to - from + 1) / 7) * 100}%`,
              },
            ]}
          />
        ))}
        {windowSegments(days).map(({ from, to }) => (
          <View
            key={from}
            pointerEvents="none"
            style={[
              styles.band,
              {
                borderColor: colors.blush,
                left: `${(from / 7) * 100}%`,
                width: `${((to - from + 1) / 7) * 100}%`,
              },
            ]}
          />
        ))}
        {days.map((day) => (
          <CalendarDay key={day.date} cell={day} onPress={onDayPress} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 0,
    paddingHorizontal: 0,
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  band: {
    position: 'absolute',
    top: DAY_TOP_PADDING,
    height: DAY_CIRCLE,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radius.pill,
  },
  fertileBand: {
    borderWidth: 0,
    borderStyle: 'solid',
  },
});
