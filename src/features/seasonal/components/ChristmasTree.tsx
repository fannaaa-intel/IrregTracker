import { Animated, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { lightColors, spacing, useThemeColors, type ColorToken } from '@/theme';

import { useLoop } from '../use-loop';
import { WAVE_INPUT, waveDegrees } from '../wave';

/** The tree's box; the drawing below uses a 48 × 72 grid. */
export const TREE_WIDTH = spacing.xxxl; // 48
export const TREE_HEIGHT = spacing.xxxl * 1.5; // 72

const STAR = spacing.lg + 2; // 18
const BREEZE = waveDegrees(1.5);
const BREEZE_MS = 5200;
const ROCK = waveDegrees(8);
const ROCK_MS = 3100;
/** Shading is always a dark wash, in both themes. */
const SHADE = lightColors.text;

// Three soft tiers, widest at the bottom. Each side bows out a little, and the hem curves down.
const TIERS = [
  'M24 24C31 34 38 46 45 59Q24 66 3 59C10 46 17 34 24 24Z',
  'M24 15C29 23 35 33 40 43Q24 49 8 43C13 33 19 23 24 15Z',
  'M24 7C27.5 13 31 20 34 27Q24 31.5 14 27C17 20 20.5 13 24 7Z',
];
// The right half of each tier, washed darker so the tree reads as round.
const SHADES = [
  'M24 24C31 34 38 46 45 59Q35 62.5 24 63Z',
  'M24 15C29 23 35 33 40 43Q32 46 24 46Z',
  'M24 7C27.5 13 31 20 34 27Q29 29 24 29.2Z',
];
// Gold garlands draped across each tier.
const GARLANDS = ['M9 51Q25 58 41 49', 'M12 36Q25 42 37 34', 'M16 22Q24 26 31 20'];
// Little lights and baubles along the garlands.
const LIGHTS: { x: number; y: number; color: ColorToken }[] = [
  { x: 13, y: 53.3, color: 'petal' },
  { x: 24, y: 55.2, color: 'gold' },
  { x: 35, y: 52.4, color: 'snow' },
  { x: 16, y: 38.4, color: 'gold' },
  { x: 27, y: 39.6, color: 'petal' },
  { x: 33, y: 36.6, color: 'gold' },
  { x: 20, y: 24, color: 'petal' },
  { x: 28, y: 22.8, color: 'snow' },
];

/** A five-point star centred in a square of side `size`. */
function starPath(size: number): string {
  const c = size / 2;
  const outer = size / 2;
  const inner = outer * 0.45;
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}
const STAR_PATH = starPath(STAR);

/**
 * Holiday look (DESIGN.md §8): a small Christmas tree with gold garlands, lights and a star.
 * It sways a little in the breeze from its trunk and the star rocks on top; both rest with Reduce
 * motion. Purely decorative.
 */
export function ChristmasTree() {
  const colors = useThemeColors();
  const breeze = useLoop(BREEZE_MS);
  const rock = useLoop(ROCK_MS);
  const sway = breeze.interpolate({ inputRange: WAVE_INPUT, outputRange: BREEZE });
  const tilt = rock.interpolate({ inputRange: WAVE_INPUT, outputRange: ROCK });

  return (
    <Animated.View style={[styles.tree, { transform: [{ rotate: sway }] }]}>
      <Svg width={TREE_WIDTH} height={TREE_HEIGHT} viewBox="0 0 48 72">
        <Rect x={20.5} y={60} width={7} height={11} rx={2} fill={colors.notice} />
        {TIERS.map((d) => (
          <Path key={d} d={d} fill={colors.pine} />
        ))}
        {SHADES.map((d) => (
          <Path key={d} d={d} fill={SHADE} opacity={0.14} />
        ))}
        {GARLANDS.map((d) => (
          <Path
            key={d}
            d={d}
            stroke={colors.gold}
            strokeWidth={1.3}
            strokeLinecap="round"
            fill="none"
            opacity={0.9}
          />
        ))}
        {LIGHTS.map((l) => (
          <Circle key={`${l.x}-${l.y}`} cx={l.x} cy={l.y} r={2} fill={colors[l.color]} />
        ))}
        {/* A soft glow where the star sits. */}
        <Circle cx={24} cy={6} r={8} fill={colors.gold} opacity={0.22} />
      </Svg>
      <Animated.View style={[styles.star, { transform: [{ rotate: tilt }] }]}>
        <Svg width={STAR} height={STAR}>
          <Path d={STAR_PATH} fill={colors.gold} strokeLinejoin="round" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tree: {
    width: TREE_WIDTH,
    height: TREE_HEIGHT,
    // Sways from the trunk, like a real tree in a light breeze.
    transformOrigin: 'bottom',
  },
  star: {
    position: 'absolute',
    top: -STAR / 2 + spacing.xs + 2,
    left: (TREE_WIDTH - STAR) / 2,
  },
});
