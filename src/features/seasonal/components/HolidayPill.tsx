import { Gift, PartyPopper } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { motion, radius, spacing, typography, useReduceMotion, useThemeColors } from '@/theme';

import type { HolidayGreeting } from '../logic';

const ICON_SIZE = 16;
/** The gift gives one small wiggle after the screen rises in (each step well under 250 ms). */
const WIGGLE_DELAY = 400;
const WIGGLE_STEP = motion.press / 1.5;

type Props = {
  greeting: HolidayGreeting;
};

/**
 * Holiday look (DESIGN.md §8): a soft pill under the Home greeting, "9 days until Christmas",
 * "Merry Christmas" or "Happy New Year". The icon wiggles once when it appears, never loops.
 */
export function HolidayPill({ greeting }: Props) {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const [wiggle] = useState(() => new Animated.Value(0));
  const Icon = greeting.kind === 'new-year' ? PartyPopper : Gift;

  useEffect(() => {
    if (reduceMotion !== false) return;
    const step = (toValue: number) =>
      Animated.timing(wiggle, {
        toValue,
        duration: WIGGLE_STEP,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const anim = Animated.sequence([
      Animated.delay(WIGGLE_DELAY),
      step(1),
      step(-1),
      step(0.5),
      step(0),
    ]);
    anim.start();
    return () => anim.stop();
  }, [wiggle, reduceMotion]);

  const rotate = wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-14deg', '14deg'] });

  return (
    <View style={[styles.pill, { backgroundColor: colors.surfaceTint }]}>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ transform: [{ rotate }] }}
      >
        <Icon size={ICON_SIZE} strokeWidth={1.75} color={colors.primaryDeep} />
      </Animated.View>
      <Text style={[typography.label, { color: colors.primaryDeep }]}>{greeting.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
});
