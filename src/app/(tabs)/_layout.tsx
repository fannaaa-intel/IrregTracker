import { Tabs } from 'expo-router/js-tabs';
import { CalendarDays, ChartColumn, House, Settings, type LucideIcon } from 'lucide-react-native';
import type { ColorValue } from 'react-native';

import { FloatingTabBar } from '@/components/FloatingTabBar';
import { useReduceMotion, useThemeColors } from '@/theme';

// DESIGN.md §4.6: line icons, stroke 1.5 (FloatingTabBar sets size and colour).
const ICON_STROKE = 1.5;

function tabIcon(Icon: LucideIcon) {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    // Our tint colors are always hex strings; lucide only accepts string colors.
    const stroke = typeof color === 'string' ? color : undefined;
    return <Icon size={size} strokeWidth={ICON_STROKE} color={stroke} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        // Soft cross-fade between tabs (respects the system's animation settings).
        animation: reduceMotion ? 'none' : 'fade',
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon(House) }} />
      <Tabs.Screen
        name="calendar"
        options={{ title: 'Calendar', tabBarIcon: tabIcon(CalendarDays) }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'History', tabBarIcon: tabIcon(ChartColumn) }}
      />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: tabIcon(Settings) }} />
    </Tabs>
  );
}
