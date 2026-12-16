import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

import { lightColors, spacing, useThemeColors, type ColorToken } from '@/theme';

import { useLoop } from '../use-loop';
import { WAVE_INPUT, waveDegrees } from '../wave';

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
const SWING = waveDegrees(5);

function Bauble({ spec, top }: { spec: BaubleSpec; top: number }) {
  const colors = useThemeColors();
  const clock = useLoop(spec.period);
  const { size } = spec;
  const string = top + spec.drop;
  const cap = size * 0.2;
  const r = size / 2;
  const cy = string + cap + r - 1;
  const height = cy + r;
  const rotate = clock.interpolate({ inputRange: WAVE_INPUT, outputRange: SWING });

  return (
    <Animated.View
      // Drawn once into a texture and rotated as a picture, not redrawn every frame.
      renderToHardwareTextureAndroid
      shouldRasterizeIOS
      style={[styles.bauble, { transform: [{ rotate }] }]}
    >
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
