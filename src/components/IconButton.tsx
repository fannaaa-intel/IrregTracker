import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { radius, touchTarget, useThemeColors } from '@/theme';

// DESIGN.md §4.6: line icons, stroke 1.5, size 22.
const ICON_SIZE = 22;
const ICON_STROKE = 1.5;

type Props = {
  icon: LucideIcon;
  /** Required: icon-only buttons need a spoken name (CLAUDE.md §6.5). */
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
  /** 'plain' = no background until pressed; 'tinted' = a soft round surfaceTint button. */
  variant?: 'plain' | 'tinted';
};

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  variant = 'plain',
}: Props) {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => {
        const active = pressed && !disabled;
        const tinted = variant === 'tinted';
        return [
          styles.button,
          {
            opacity: disabled ? 0.35 : 1,
            backgroundColor: tinted || active ? colors.surfaceTint : 'transparent',
            // A soft press, like Button and Chip (DESIGN.md §6).
            transform: [{ scale: tinted && active ? 0.94 : 1 }],
          },
        ];
      }}
    >
      <Icon
        size={ICON_SIZE}
        strokeWidth={ICON_STROKE}
        color={variant === 'tinted' ? colors.primaryDeep : colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
