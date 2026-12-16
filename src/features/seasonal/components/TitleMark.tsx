import { Animated } from 'react-native';

import { Flower, Snowflake } from '@/components/Ornaments';
import { useThemeColors } from '@/theme';

import { useHolidayLook } from '../store';
import { useLoop } from '../use-loop';

/** One slow turn: calm enough to notice only when you look at it. */
const TURN_MS = 24_000;

type Props = {
  size: number;
};

function TurningSnowflake({ size }: Props) {
  const colors = useThemeColors();
  const turn = useLoop(TURN_MS);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Snowflake size={size} color={colors.gold} />
    </Animated.View>
  );
}

/**
 * The small ornament beside a screen's large title (DESIGN.md §4.8): the blush flower, or during
 * the holiday look a gold snowflake that turns very slowly. Decorative only.
 */
export function TitleMark({ size }: Props) {
  const colors = useThemeColors();
  const holiday = useHolidayLook();
  if (holiday) return <TurningSnowflake size={size} />;
  return <Flower size={size} color={colors.blush} centerColor={colors.petal} />;
}
