import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Snowflake } from '@/components/Ornaments';
import { radius, useReduceMotion, useThemeColors } from '@/theme';

import { makeFlakes, SNOW_CYCLE_MS, type Flake } from '../flakes';

const FLAKES = makeFlakes();

type FlakeProps = {
  flake: Flake;
  clock: Animated.Value;
  width: number;
  height: number;
  color: string;
};

function FallingFlake({ flake, clock, width, height, color }: FlakeProps) {
  // Where this flake is in its own fall, 0 (above the top) … 1 (bottom). Whole-number speeds
  // keep the loop seamless when the clock wraps from 1 back to 0.
  const [progress] = useState(() =>
    Animated.modulo(Animated.add(Animated.multiply(clock, flake.speed), flake.phase), 1),
  );
  const { size, sway, opacity } = flake;
  const transform = [
    { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-size * 2, height] }) },
    {
      translateX: progress.interpolate({
        inputRange: [0, 0.25, 0.5, 0.75, 1],
        outputRange: [0, sway, 0, -sway, 0],
      }),
    },
    ...(flake.shape === 'star'
      ? [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '200deg'] }) }]
      : []),
  ];
  return (
    <Animated.View
      style={[
        styles.flake,
        {
          left: flake.x * width,
          opacity: progress.interpolate({
            inputRange: [0, 0.06, 0.8, 1],
            outputRange: [0, opacity, opacity, 0],
          }),
          transform,
        },
      ]}
    >
      {flake.shape === 'star' ? (
        <Snowflake size={size} color={color} />
      ) : (
        <View
          style={{ width: size, height: size, borderRadius: radius.pill, backgroundColor: color }}
        />
      )}
    </Animated.View>
  );
}

/**
 * Holiday look (DESIGN.md §8): soft snow drifting down behind a screen's content, near flakes
 * falling faster than far ones. One looping clock on the native thread drives every flake.
 * With Reduce motion the flakes stay still, scattered across the sky. Purely decorative.
 */
export function Snowfall() {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const { width, height } = useWindowDimensions();
  const [clock] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion !== false) return;
    clock.setValue(0);
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: SNOW_CYCLE_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [clock, reduceMotion]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {FLAKES.map((flake, i) => (
        <FallingFlake
          key={i}
          flake={flake}
          clock={clock}
          width={width}
          height={height}
          color={colors.snow}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flake: {
    position: 'absolute',
    top: 0,
  },
});
