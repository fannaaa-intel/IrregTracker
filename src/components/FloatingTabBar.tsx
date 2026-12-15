import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CONTENT_MAX_WIDTH, radius, shadow, spacing, typography, useThemeColors } from '@/theme';

// DESIGN.md §4.6: line icons, size 22, textMuted (primary when active).
const ICON_SIZE = 22;
const INDICATOR_HEIGHT = 3;

/**
 * The tab bar as a floating card: rounded, thin border, soft shadow, inset from the screen edges
 * and sitting above the home indicator. The active tab is shown by colour, a bolder label and a
 * short underline (never colour alone). No ripple; a quiet opacity press instead.
 */
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const colors = useThemeColors();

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
        style={[
          styles.bar,
          shadow.soft,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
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
              style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}
            >
              <View
                style={[
                  styles.iconPill,
                  { backgroundColor: focused ? colors.surfaceTint : 'transparent' },
                ]}
              >
                {options.tabBarIcon?.({ focused, color, size: ICON_SIZE })}
              </View>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                style={[typography.caption, focused ? styles.activeLabel : null, { color }]}
              >
                {title}
              </Text>
              <View
                style={[
                  styles.indicator,
                  { backgroundColor: focused ? colors.primary : 'transparent' },
                ]}
              />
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
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  item: {
    flex: 1,
    minHeight: spacing.xxl + spacing.md, // 44 pt touch target
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs / 2,
  },
  iconPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.pill,
  },
  activeLabel: {
    fontFamily: typography.label.fontFamily,
  },
  indicator: {
    width: spacing.lg,
    height: INDICATOR_HEIGHT,
    borderRadius: radius.pill,
    marginTop: spacing.xs / 2,
  },
});
