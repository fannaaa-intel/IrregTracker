import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import {
  CONTENT_MAX_WIDTH,
  motion,
  radius,
  shadow,
  spacing,
  typography,
  useReduceMotion,
  useThemeColors,
} from '@/theme';

// DESIGN.md §4.6: line icons, size 22, textMuted (primary when active).
const ICON_SIZE = 22;
// The round highlight behind the active icon.
const HIGHLIGHT_SIZE = spacing.xxl + spacing.xs; // 36
const BAR_BORDER = 1;
const BAR_PAD_X = spacing.xs;
const BAR_PAD_Y = spacing.sm;

/**
 * The tab bar as a floating capsule above the home indicator. The active tab gets a soft round
 * highlight that glides between tabs (≤ 250 ms, still with Reduce motion), plus the primary colour
 * and a bolder label, so it never relies on colour alone. A quiet shrink on press, no ripple.
 */
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const [barWidth, setBarWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(state.index));
  const count = state.routes.length;

  useEffect(() => {
    if (reduceMotion !== false) {
      position.setValue(state.index);
      return;
    }
    const anim = Animated.timing(position, {
      toValue: state.index,
      duration: motion.sheet,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [position, reduceMotion, state.index]);

  const onLayout = (e: LayoutChangeEvent) => setBarWidth(e.nativeEvent.layout.width);
  // Absolute children sit inside the border, so measure the slot width from the padding box.
  const itemWidth = barWidth > 0 ? (barWidth - 2 * (BAR_BORDER + BAR_PAD_X)) / count : 0;
  const highlightX = Animated.add(
    Animated.multiply(position, itemWidth),
    BAR_PAD_X + (itemWidth - HIGHLIGHT_SIZE) / 2,
  );

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.bg,
          paddingBottom: Math.max(insets.bottom, spacing.md),
          paddingLeft: spacing.lg + insets.left,
          paddingRight: spacing.lg + insets.right,
        },
      ]}
    >
      <View
        accessibilityRole="tablist"
        onLayout={onLayout}
        style={[
          styles.bar,
          shadow.float,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {/* Hidden until measured so it never flashes at the wrong spot. */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.highlight,
            {
              backgroundColor: colors.surfaceTint,
              opacity: itemWidth > 0 ? 1 : 0,
              transform: [{ translateX: highlightX }],
            },
          ]}
        />
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = index === state.index;
          const color = focused ? colors.primary : colors.textMuted;
          const title = options.title ?? route.name;
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          const onLongPress = () => emitter.emit({ type: 'tabLongPress', target: route.key });

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="tab"
              accessibilityLabel={options.tabBarAccessibilityLabel ?? title}
              accessibilityState={{ selected: focused }}
              testID={options.tabBarButtonTestID}
              style={({ pressed }) => [
                styles.item,
                { opacity: pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] },
              ]}
            >
              <View style={styles.iconSlot}>
                {options.tabBarIcon?.({ focused, color, size: ICON_SIZE })}
              </View>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                style={[typography.caption, focused ? styles.activeLabel : null, { color }]}
              >
                {title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: spacing.sm,
  },
  bar: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    flexDirection: 'row',
    borderWidth: BAR_BORDER,
    borderRadius: radius.pill,
    paddingHorizontal: BAR_PAD_X,
    paddingVertical: BAR_PAD_Y,
  },
  highlight: {
    position: 'absolute',
    top: BAR_PAD_Y,
    left: 0,
    width: HIGHLIGHT_SIZE,
    height: HIGHLIGHT_SIZE,
    borderRadius: radius.pill,
  },
  item: {
    flex: 1,
    minHeight: spacing.xxl + spacing.md, // 44 pt touch target
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  iconSlot: {
    width: HIGHLIGHT_SIZE,
    height: HIGHLIGHT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeLabel: {
    fontFamily: typography.label.fontFamily,
  },
});
