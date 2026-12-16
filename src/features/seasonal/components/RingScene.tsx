import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Rect } from 'react-native-svg';

import { motion, spacing, useReduceMotion, useThemeColors } from '@/theme';

import { ChristmasTree, TREE_WIDTH } from './ChristmasTree';

const GIFT_WIDTH = spacing.xxl + spacing.md; // 44
const GIFT_HEIGHT = spacing.xxl; // 32
/** Starts once the ring has begun rising in; the gifts follow the tree. */
const TREE_DELAY = 300;
const GIFT_DELAY = 420;

/** Two wrapped gifts, a big cranberry one and a small pine one, both tied with gold. */
function Gifts() {
  const colors = useThemeColors();
  return (
    <Svg width={GIFT_WIDTH} height={GIFT_HEIGHT} viewBox="0 0 44 32">
      <Rect x={2} y={12} width={24} height={20} rx={2.5} fill={colors.primary} />
      <Rect x={0.5} y={9} width={27} height={5.5} rx={2} fill={colors.petal} />
      <Rect x={11.75} y={9} width={4.5} height={23} fill={colors.gold} />
      <Ellipse
        cx={10.5}
        cy={6.5}
        rx={4.2}
        ry={2.6}
        fill={colors.gold}
        rotation={-25}
        origin="10.5, 6.5"
      />
      <Ellipse
        cx={17.5}
        cy={6.5}
        rx={4.2}
        ry={2.6}
        fill={colors.gold}
        rotation={25}
        origin="17.5, 6.5"
      />
      <Rect x={29} y={18} width={14} height={14} rx={2} fill={colors.pine} />
      <Rect x={29} y={22.5} width={14} height={3} fill={colors.gold} />
      <Rect x={34.5} y={18} width={3} height={14} fill={colors.gold} />
    </Svg>
  );
}

/** Rises from the ground once (≤ 250 ms), after `delay`. Already there with Reduce motion. */
function GrowIn({ delay, children }: { delay: number; children: ReactNode }) {
  const reduceMotion = useReduceMotion();
  const [grow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion === null) return;
    if (reduceMotion) {
      grow.setValue(1);
      return;
    }
    const anim = Animated.timing(grow, {
      toValue: 1,
      duration: motion.sheet,
      delay,
      easing: Easing.out(Easing.back(1.6)),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [grow, reduceMotion, delay]);

  return (
    <Animated.View
      style={[
        styles.grow,
        {
          opacity: grow.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
          transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Holiday look (DESIGN.md §8): a Christmas tree standing at the ring's lower left and two gifts at
 * its lower right, out at the corners of the ring's box where the circle curves away, so they
 * never touch the ring on any phone width. Passed to CycleRing as its `scene`. Decorative only.
 */
export function RingScene() {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <View style={styles.tree}>
        <GrowIn delay={TREE_DELAY}>
          <ChristmasTree />
        </GrowIn>
      </View>
      <View style={styles.gifts}>
        <GrowIn delay={GIFT_DELAY}>
          <Gifts />
        </GrowIn>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: {
    transformOrigin: 'bottom',
  },
  tree: {
    position: 'absolute',
    bottom: 0,
    // Half outside the ring's box, plus a step more, so the upper tiers clear the ring's track.
    left: -TREE_WIDTH / 2 - spacing.md,
  },
  gifts: {
    position: 'absolute',
    bottom: 0,
    right: -GIFT_WIDTH / 2,
  },
});
