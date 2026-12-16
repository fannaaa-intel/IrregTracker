import { useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Snowfall } from '@/features/seasonal/components/Snowfall';
import { useHolidayLook } from '@/features/seasonal/store';
import { usePageFrame, useTopSpace, useThemeColors } from '@/theme';

import { TopScrim } from './TopScrim';

type Props = {
  children: ReactNode;
  /** Padding and gaps for the scrolling content; the top padding is added here. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Decoration drawn behind the content, e.g. the Home blob. */
  backdrop?: ReactNode;
  /** Fixed things drawn over the content, e.g. bottom bars. */
  overlay?: ReactNode;
  /** The screen's title, shown small in the top bar once the large title scrolls away. */
  title?: string;
};

/**
 * A tab screen's scrolling page. During the holiday look, snow drifts behind the content.
 * Content starts below the status bar with room to breathe (more
 * on taller phones), and scrolls up under a soft fade instead of being cut off at the status bar.
 */
export function TabScreen({ children, contentStyle, backdrop, overlay, title }: Props) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const topSpace = useTopSpace();
  const frame = usePageFrame();
  const [scrollY] = useState(() => new Animated.Value(0));
  const holiday = useHolidayLook();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      {backdrop}
      {holiday ? <Snowfall /> : null}
      <Animated.ScrollView
        contentContainerStyle={[contentStyle, frame, { paddingTop: insets.top + topSpace }]}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
      >
        {children}
      </Animated.ScrollView>
      <TopScrim inset={insets.top} scrollY={scrollY} title={title} titleFrom={topSpace} />
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
