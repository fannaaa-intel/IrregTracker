import { Animated, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radius, spacing, useThemeColors } from '@/theme';

import { waveDegrees, WAVE_INPUT } from '../../seasonal/wave';
import { CORE_DROP, MARK_DROPS, MARK_SIZE } from '../mark';
import { OPENING } from '../timeline';
import {
  degrees,
  easeIn,
  easeOut,
  easeOutBack,
  easeOutSoft,
  join,
  through,
  tween,
  type Step,
} from '../track';

/** How far the drop hops above the middle of the ring. */
const HOP = 84;
const SWIRL = 130;
const RIPPLE = 72;
const SPLASH_DROPLETS = 9;

type ClockProps = { clock: Animated.Value };

/** One drop of the ring: swirls into the middle, then grows back out of the splash. */
function RingDrop({ clock, index }: ClockProps & { index: number }) {
  const drop = MARK_DROPS[index];
  const back = OPENING.drops[index];
  if (drop === undefined || back === undefined) return null;
  const { angle } = drop;
  const { gather } = OPENING;
  return (
    <Animated.View
      style={[
        styles.square,
        {
          transform: [
            {
              rotate: clock.interpolate(
                degrees(
                  join(
                    tween(angle, angle + SWIRL, gather, easeIn),
                    tween(angle - SWIRL, angle, back, easeOut),
                  ),
                ),
              ),
            },
            {
              scale: clock.interpolate(
                join(tween(1, 0, gather, easeIn), tween(0, 1, back, easeOutBack)),
              ),
            },
          ],
        },
      ]}
    >
      <Svg width={MARK_SIZE} height={MARK_SIZE}>
        <Path d={drop.path} fill={drop.color} />
      </Svg>
    </Animated.View>
  );
}

/** The one drop everything gathers into: hops, falls, and flattens into the splash. */
function CoreDrop({ clock }: ClockProps) {
  const { form, lift, fall, land } = OPENING;
  return (
    <Animated.View
      style={[
        styles.square,
        {
          opacity: clock.interpolate(join(tween(0, 1, form), tween(1, 0, land, easeIn))),
          transform: [
            {
              translateY: clock.interpolate(
                join(tween(0, -HOP, lift, easeOutSoft), tween(-HOP, 0, fall, easeIn)),
              ),
            },
            {
              scaleX: clock.interpolate(
                join(tween(0, 1, form), tween(1, 0.84, fall), tween(0.84, 1.9, land)),
              ),
            },
            {
              scaleY: clock.interpolate(
                join(tween(0, 1, form), tween(1, 1.22, fall), tween(1.22, 0.3, land)),
              ),
            },
          ],
        },
      ]}
    >
      <Svg width={MARK_SIZE} height={MARK_SIZE}>
        <Path d={CORE_DROP.path} fill={CORE_DROP.color} />
      </Svg>
    </Animated.View>
  );
}

function Ripple({ clock, step }: ClockProps & { step: Step }) {
  const colors = useThemeColors();
  return (
    <Animated.View
      style={[
        styles.ripple,
        {
          borderColor: colors.petal,
          opacity: clock.interpolate(
            join(tween(0, 0.7, { delay: step.delay - 1, duration: 1 }), tween(0.7, 0, step)),
          ),
          transform: [{ scale: clock.interpolate(tween(0.2, 2.6, step)) }],
        },
      ]}
    />
  );
}

/** A small round droplet thrown out by the splash. */
function Droplet({ clock, index }: ClockProps & { index: number }) {
  const { splash, splashFade } = OPENING;
  const angle = ((index * 360) / SPLASH_DROPLETS - 80) * (Math.PI / 180);
  const reach = MARK_SIZE * (index % 2 === 0 ? 0.68 : 0.54);
  const size = index % 3 === 0 ? spacing.sm : spacing.xs;
  const color = MARK_DROPS[index % MARK_DROPS.length]?.color;
  return (
    <Animated.View
      style={[
        styles.droplet,
        {
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          backgroundColor: color,
          opacity: clock.interpolate(
            join(
              tween(0, 1, { delay: splash.delay - 1, duration: 1 }),
              tween(1, 0, splashFade, easeIn),
            ),
          ),
          transform: [
            { translateX: clock.interpolate(tween(0, Math.cos(angle) * reach, splash)) },
            { translateY: clock.interpolate(tween(0, Math.sin(angle) * reach, splash)) },
          ],
        },
      ]}
    />
  );
}

type Props = ClockProps & {
  /** A slow 0 → 1 loop: the finished ring keeps rocking gently while the app loads. */
  sway: Animated.Value;
  /** 0 → 1 as the app appears: the ring grows past the edges of view. */
  exit: Animated.Value;
};

/** The mark, starting exactly where the native splash left it. */
export function OpeningMark({ clock, sway, exit }: Props) {
  return (
    <Animated.View
      style={[
        styles.mark,
        {
          transform: [
            { scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 3] }) },
            { scale: clock.interpolate(through([1, 1.07, 0.98, 1], OPENING.settle)) },
            { rotate: sway.interpolate({ inputRange: WAVE_INPUT, outputRange: waveDegrees(10) }) },
          ],
        },
      ]}
    >
      {OPENING.ripples.map((step) => (
        <Ripple key={step.delay} clock={clock} step={step} />
      ))}
      {Array.from({ length: SPLASH_DROPLETS }, (_, i) => (
        <Droplet key={i} clock={clock} index={i} />
      ))}
      {MARK_DROPS.map((drop, i) => (
        <RingDrop key={drop.angle} clock={clock} index={i} />
      ))}
      <CoreDrop clock={clock} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: MARK_SIZE,
    height: MARK_SIZE,
  },
  square: {
    position: 'absolute',
    width: MARK_SIZE,
    height: MARK_SIZE,
  },
  ripple: {
    position: 'absolute',
    top: (MARK_SIZE - RIPPLE) / 2,
    left: (MARK_SIZE - RIPPLE) / 2,
    width: RIPPLE,
    height: RIPPLE,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  droplet: {
    position: 'absolute',
    top: MARK_SIZE / 2,
    left: MARK_SIZE / 2,
    borderRadius: radius.pill,
  },
});
