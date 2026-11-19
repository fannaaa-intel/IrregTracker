import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FadeIn } from '@/components/FadeIn';
import { spacing, touchTarget, typography, useThemeColors } from '@/theme';

/**
 * Home: extra cards (phase, fertile days) folded away so the screen stays simple.
 * Closed by default; one tap opens them.
 */
export function MoreAboutCycle({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const Icon = open ? ChevronUp : ChevronDown;
  const label = open ? 'Show less' : 'More about this cycle';

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.toggle, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text style={[typography.label, { color: colors.primary }]}>{label}</Text>
        <Icon size={spacing.lg + spacing.xs} strokeWidth={1.5} color={colors.primary} />
      </Pressable>
      {open ? <FadeIn style={styles.content}>{children}</FadeIn> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  toggle: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  content: {
    gap: spacing.xl,
  },
});
