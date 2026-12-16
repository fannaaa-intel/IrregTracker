import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from '@/theme';

/**
 * A clock that runs 0 → 1 every `periodMs`, forever, entirely on the native thread (one linear
 * timing with native looping, no JS between laps). Map it with `interpolate` (see wave.ts).
 * Stays at 0 with Reduce motion, so whatever it drives sits at rest.
 */
export function useLoop(periodMs: number): Animated.Value {
  const reduceMotion = useReduceMotion();
  const [clock] = useState(() => new Animated.Value(0));

  useEffect(() => {
    clock.setValue(0);
    if (reduceMotion !== false) return;
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: periodMs,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [clock, reduceMotion, periodMs]);

  return clock;
}
