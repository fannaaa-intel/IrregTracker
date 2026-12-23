import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { Blob } from '@/components/Blob';
import { darkColors, lightColors, spacing, useReduceMotion, useThemeColors } from '@/theme';

import { getPhoneSchemeAtLaunch } from '../../appearance/store';
import { useLoop } from '../../seasonal/use-loop';
import { MARK_SIZE } from '../mark';
import { exitDuration, OPENING } from '../timeline';
import { easeOutBack, tween } from '../track';
import { OpeningMark } from './OpeningMark';
import { OpeningName } from './OpeningName';

const BLOB = 280;
const SWAY_MS = 9000;

type Props = {
  /** The app underneath can be shown (fonts loaded, storage opened or failed). */
  ready: boolean;
  /** Text waits for its font, so it never flashes in the phone's own one. */
  fontsReady: boolean;
  /** The first frame is laid out: the native splash can go. */
  onShown: () => void;
  onDone: () => void;
};

/**
 * Opening animation (DESIGN.md §4, §6), played while the app loads underneath. One native clock
 * drives every part (track.ts), so a busy start can't make it stutter. If loading takes longer,
 * the finished picture keeps swaying softly until the app is ready. Decorative only: hidden from
 * screen readers, and a quick fade with Reduce motion on.
 */
export function OpeningOverlay({ ready, fontsReady, onShown, onDone }: Props) {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const sway = useLoop(SWAY_MS);
  const [clock] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [played, setPlayed] = useState(false);
  // The native splash follows the phone's theme; ease from it into the app's chosen theme.
  const splashBg = getPhoneSchemeAtLaunch() === 'dark' ? darkColors.bg : lightColors.bg;

  useEffect(() => {
    if (reduceMotion !== false) return;
    const play = Animated.timing(clock, {
      toValue: OPENING.end,
      duration: OPENING.end,
      delay: OPENING.hold,
      easing: Easing.linear, // each part has its own curve
      useNativeDriver: true,
    });
    play.start(({ finished }) => {
      if (finished) setPlayed(true);
    });
    return () => play.stop();
  }, [reduceMotion, clock]);

  const leaving = ready && (reduceMotion === true || played);
  useEffect(() => {
    if (!leaving) return;
    const leave = Animated.timing(exit, {
      toValue: 1,
      duration: exitDuration(reduceMotion === true),
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    leave.start(({ finished }) => {
      if (finished) onDone();
    });
    return () => leave.stop();
  }, [leaving, reduceMotion, exit, onDone]);

  const bloom = {
    opacity: clock.interpolate(tween(0, 1, OPENING.bloom)),
    transform: [{ scale: clock.interpolate(tween(0.5, 1, OPENING.bloom, easeOutBack)) }],
  };
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onShown}
      style={[
        StyleSheet.absoluteFill,
        styles.center,
        {
          backgroundColor: colors.bg,
          opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        },
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: splashBg,
            opacity: clock.interpolate(tween(1, 0, OPENING.theme)),
          },
        ]}
      />
      <Animated.View style={[styles.blobTop, bloom]}>
        <Blob size={BLOB} style={styles.blobInner} />
      </Animated.View>
      <Animated.View style={[styles.blobBottom, bloom]}>
        <Blob size={BLOB * 0.8} style={styles.blobInner} />
      </Animated.View>

      {/* With Reduce motion the ring only fades; it doesn't grow past you. */}
      <OpeningMark clock={clock} sway={sway} exit={reduceMotion === true ? clock : exit} />

      <View style={styles.below}>{fontsReady ? <OpeningName clock={clock} /> : null}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  blobTop: {
    position: 'absolute',
    top: -BLOB * 0.35,
    right: -BLOB * 0.35,
    width: BLOB,
    height: BLOB,
  },
  blobBottom: {
    position: 'absolute',
    bottom: -BLOB * 0.3,
    left: -BLOB * 0.3,
    width: BLOB * 0.8,
    height: BLOB * 0.8,
  },
  blobInner: {
    top: 0,
    left: 0,
  },
  below: {
    position: 'absolute',
    top: '50%',
    left: spacing.xl,
    right: spacing.xl,
    marginTop: MARK_SIZE / 2 + spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
});
