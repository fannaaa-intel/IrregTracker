import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { Flower, Snowflake } from '@/components/Ornaments';
import { useReduceMotion, useThemeColors } from '@/theme';

import { useHolidayLook } from '../store';

/** One slow turn: calm enough to notice only when you look at it. */
const TURN_MS = 24_000;

type Props = {
  size: number;
};

function TurningSnowflake({ size }: Props) {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const [turn] = useState(() => new Animated.Value(0));

  useEffect(() => {
    turn.setValue(0);
    if (reduceMotion !== false) return;
    const loop = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: TURN_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [turn, reduceMotion]);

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
