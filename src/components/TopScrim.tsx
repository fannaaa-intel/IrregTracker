import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { fontFamily, spacing, touchTarget, typography, useThemeColors } from '@/theme';

type Props = {
  /** The status bar's height (top safe-area inset). */
  inset: number;
  scrollY: Animated.Value;
  /** The screen's title: shown small in a top bar once the large title has scrolled away. */
  title?: string;
  /** Scroll distance at which the large title starts going under the status bar. */
  titleFrom?: number;
};

/**
 * Background behind the status bar, with a soft fade below it, so scrolled content never runs
 * into the clock and icons. Invisible at the top of the page, so the header blob shows through;
 * it comes in over the first few points of scrolling (tied to the finger, not a timed animation).
 * With a title, a compact centered title bar fades in as the large title leaves, iOS-style.
 */
export function TopScrim({ inset, scrollY, title, titleFrom = 0 }: Props) {
  const colors = useThemeColors();
  const opacity = scrollY.interpolate({
    inputRange: [0, spacing.lg],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const titleOpacity = scrollY.interpolate({
    inputRange: [titleFrom + spacing.sm, titleFrom + spacing.xxl],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.scrim}
    >
      <Animated.View style={{ height: inset, backgroundColor: colors.bg, opacity }} />
      <View>
        <Animated.View style={[styles.fade, { opacity }]}>
          <Fade id="topScrim" color={colors.bg} />
        </Animated.View>
        {title !== undefined ? (
          <Animated.View style={{ opacity: titleOpacity }}>
            <View style={[styles.bar, { backgroundColor: colors.bg }]}>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                style={[typography.body, styles.title, { color: colors.text }]}
              >
                {title}
              </Text>
            </View>
            <Fade id="topScrimTitle" color={colors.bg} />
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

function Fade({ id, color }: { id: string; color: string }) {
  return (
    <Svg width="100%" height={spacing.xl}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={1} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  fade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  title: {
    fontFamily: fontFamily.semibold,
  },
  bar: {
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
  },
});
