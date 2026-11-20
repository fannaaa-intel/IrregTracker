import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { spacing, useThemeColors } from '@/theme';

type Props = {
  /** The status bar's height (top safe-area inset). */
  inset: number;
  scrollY: Animated.Value;
};

/**
 * Background behind the status bar, with a soft fade below it, so scrolled content never runs
 * into the clock and icons. Invisible at the top of the page, so the header blob shows through;
 * it comes in over the first few points of scrolling (tied to the finger, not a timed animation).
 */
export function TopScrim({ inset, scrollY }: Props) {
  const colors = useThemeColors();
  const opacity = scrollY.interpolate({
    inputRange: [0, spacing.lg],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.scrim, { opacity }]}
    >
      <View style={{ height: inset, backgroundColor: colors.bg }} />
      <Svg width="100%" height={spacing.xl}>
        <Defs>
          <LinearGradient id="topScrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.bg} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.bg} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#topScrim)" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
