import { StyleSheet, Text, View } from 'react-native';

import { formatMonth } from '@/lib/date';
import { fontFamily, radius, spacing, typography, useThemeColors } from '@/theme';

import {
  fertileSegments,
  laterSegments,
  weekdayInitials,
  windowSegments,
  type MonthGrid,
} from '../logic';
import { CalendarDay, DAY_CIRCLE, DAY_TOP_PADDING } from './CalendarDay';
import { CalendarHeader } from './CalendarHeader';

type Props = {
  grid: MonthGrid;
  onDayPress: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  canGoNext: boolean;
  /** Given while another month is open: shows a "Today" pill in the header. */
  onToday?: () => void;
};

export function CalendarMonth({
  grid,
  onDayPress,
  onPrevMonth,
  onNextMonth,
  canGoNext,
  onToday,
}: Props) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <CalendarHeader
        title={formatMonth(grid.month)}
        onPrev={onPrevMonth}
        onNext={onNextMonth}
        canGoNext={canGoNext}
        onToday={onToday}
      />

      <View
        style={styles.week}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {weekdayInitials().map((initial, i) => (
          <Text key={i} style={[typography.caption, styles.weekday, { color: colors.textMuted }]}>
            {initial}
          </Text>
        ))}
      </View>

      {grid.weeks.map((week, row) => (
        <View key={row} style={styles.week}>
          {/* Possible fertile days: a soft solid band (shape differs from the dashed window). */}
          {fertileSegments(week).map(({ from, to }) => (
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
          {/* Later periods: a thinner, dotted band, because they're rougher estimates. */}
          {laterSegments(week).map(({ from, to }) => (
            <View
              key={`l${from}`}
              pointerEvents="none"
              style={[
                styles.band,
                styles.laterBand,
                {
                  borderColor: colors.blush,
                  left: `${(from / 7) * 100}%`,
                  width: `${((to - from + 1) / 7) * 100}%`,
                },
              ]}
            />
          ))}
          {/* DESIGN.md §4.5: dashed band joining the predicted days, drawn behind them. */}
          {windowSegments(week).map(({ from, to }) => (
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
          {week.map((cell, column) =>
            cell === null ? (
              <View key={column} style={styles.empty} />
            ) : (
              <CalendarDay key={cell.date} cell={cell} onPress={onDayPress} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  week: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.semibold,
  },
  empty: {
    flex: 1,
  },
  band: {
    position: 'absolute',
    top: DAY_TOP_PADDING,
    height: DAY_CIRCLE,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radius.pill,
  },
  laterBand: {
    borderWidth: 1.5,
    borderStyle: 'dotted',
  },
  fertileBand: {
    borderWidth: 0,
    borderStyle: 'solid',
  },
});
