import { useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { radius, useThemeColors, type ColorToken } from '@/theme';

import { useLoop } from '../use-loop';
import { twinklePhases, WAVE_INPUT, waveBetween } from '../wave';

export type TreeLight = { x: number; y: number; color: ColorToken };

const BULB = 4;
const GLOW = 10;
/** One twinkle, dim → bright → dim. Slow enough to feel like candlelight, not a warning light. */
const TWINKLE_MS = 2600;
const BULB_LEVELS = waveBetween(0.35, 1);
const GLOW_LEVELS = waveBetween(0, 0.45);

type LightProps = {
  light: TreeLight;
  clock: Animated.Value;
  phase: number;
};

function Light({ light, clock, phase }: LightProps) {
  const colors = useThemeColors();
  const [beat] = useState(() => Animated.modulo(Animated.add(clock, phase), 1));
  const color = colors[light.color];
  return (
    <>
      <Animated.View
        style={[
          styles.dot,
          {
            width: GLOW,
            height: GLOW,
            left: light.x - GLOW / 2,
            top: light.y - GLOW / 2,
            backgroundColor: color,
            opacity: beat.interpolate({ inputRange: WAVE_INPUT, outputRange: GLOW_LEVELS }),
          },
        ]}
      />
      <Animated.View
        style={[
          styles.dot,
          {
            width: BULB,
            height: BULB,
            left: light.x - BULB / 2,
            top: light.y - BULB / 2,
            backgroundColor: color,
            opacity: beat.interpolate({ inputRange: WAVE_INPUT, outputRange: BULB_LEVELS }),
          },
        ]}
      />
    </>
  );
}

/**
 * Holiday look (DESIGN.md §8): the tree's string lights, each softly brightening and dimming on
 * its own beat with a faint glow. Coordinates are in the tree's own points. One native clock
 * drives every light; with Reduce motion they hold still at mixed brightness.
 */
export function TwinkleLights({ lights }: { lights: readonly TreeLight[] }) {
  const clock = useLoop(TWINKLE_MS);
  const [phases] = useState(() => twinklePhases(lights.length));
  return (
    <>
      {lights.map((light, i) => (
        <Light key={`${light.x}-${light.y}`} light={light} clock={clock} phase={phases[i] ?? 0} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    borderRadius: radius.pill,
  },
});
