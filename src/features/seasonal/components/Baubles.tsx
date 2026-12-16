import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

import { lightColors, spacing, useReduceMotion, useThemeColors, type ColorToken } from '@/theme';

type BaubleSpec = {
  size: number;
  /** String length below the status bar. */
  drop: number;
  color: ColorToken;
  /** One full swing there and back, in ms. Different periods keep them out of step. */
  period: number;
};

// Left to right. Sizes and drops come from the spacing scale.
const BAUBLES: BaubleSpec[] = [
  { size: spacing.xl + 2, drop: spacing.xxl + spacing.xs, color: 'petal', period: 3800 },
  { size: spacing.lg + spacing.xs, drop: spacing.md, color: 'gold', period: 3300 },
  { size: spacing.xxl, drop: spacing.xl, color: 'pine', period: 4400 },
];
/** The glint is white in both themes. */
const GLINT = lightColors.surface;
/** How far each one swings either way. */
const SWING_DEG = 5;

function Bauble({ spec, top }: { spec: BaubleSpec; top: number }) {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const [swing] = useState(() => new Animated.Value(0));
  const { size, period } = spec;
  const string = top + spec.drop;
  const cap = size * 0.2;
  const r = size / 2;
  const cy = string + cap + r - 1;
  const height = cy + r;

  useEffect(() => {
    swing.setValue(0);
    if (reduceMotion !== false) return;
    const to = (toValue: number) =>
      Animated.timing(swing, {
        toValue,
        duration: period / 2,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([to(1), to(-1)]));
    loop.start();
    return () => loop.stop();
  }, [swing, reduceMotion, period]);

  const rotate = swing.interpolate({
    inputRange: [-1, 1],
    outputRange: [`-${SWING_DEG}deg`, `${SWING_DEG}deg`],
  });

  return (
    <Animated.View style={[styles.bauble, { transform: [{ rotate }] }]}>
      <Svg width={size} height={height}>
        <Line
          x1={r}
          y1={0}
          x2={r}
          y2={string}
          stroke={colors.textMuted}
          strokeWidth={1}
          opacity={0.5}
        />
        <Rect
          x={r - cap * 0.75}
          y={string}
          width={cap * 1.5}
          height={cap}
          rx={1.5}
          fill={colors.gold}
        />
        <Circle cx={r} cy={cy} r={r} fill={colors[spec.color]} />
        {/* A soft gold band and a glint, so it reads as glass rather than a flat dot. */}
        <Path
          d={`M${r * 0.18} ${cy + r * 0.1} Q${r} ${cy + r * 0.45} ${r * 1.82} ${cy + r * 0.1}`}
          stroke={colors.gold}
          strokeWidth={1.5}
          fill="none"
          opacity={0.85}
        />
        <Ellipse
          cx={r * 0.65}
          cy={cy - r * 0.4}
          rx={r * 0.22}
          ry={r * 0.14}
          fill={GLINT}
          opacity={0.45}
        />
      </Svg>
    </Animated.View>
  );
}

/**
 * Holiday look (DESIGN.md §8): three glass baubles hanging from the top edge behind the Home
 * header, each swinging gently on its string. Still with Reduce motion. Purely decorative.
 */
export function Baubles() {
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.row, { right: spacing.lg + insets.right }]}
    >
      {BAUBLES.map((spec) => (
        <Bauble key={spec.color} spec={spec} top={insets.top} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    top: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  bauble: {
    // Swing from where the string is tied, not from the middle.
    transformOrigin: 'top',
  },
});
