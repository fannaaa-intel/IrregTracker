import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, typography, useThemeColors } from '@/theme';

import { Button } from './Button';
import { FadeIn } from './FadeIn';

/** How long the bar stays before it hides by itself. Long enough to read and reach Undo. */
export const UNDO_VISIBLE_MS = 7000;

type Props = {
  /** Changes with every new save, so the timer restarts. */
  id: number;
  text: string;
  onUndo: () => void;
  onHide: () => void;
};

/** A calm bar after a bulk save: what happened, and one tap to undo it. */
export function UndoBar({ id, text, onUndo, onHide }: Props) {
  const colors = useThemeColors();

  // Only a new save restarts the timer, not every re-render of the screen.
  const hide = useRef(onHide);
  useEffect(() => {
    hide.current = onHide;
  }, [onHide]);
  useEffect(() => {
    const timer = setTimeout(() => hide.current(), UNDO_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id]);

  return (
    <FadeIn key={id} style={styles.wrap}>
      <View accessibilityLiveRegion="polite" style={[styles.bar, { backgroundColor: colors.text }]}>
        <Text style={[typography.body, styles.text, { color: colors.bg }]}>{text}</Text>
        <View style={[styles.undo, { backgroundColor: colors.bg }]}>
          <Button
            variant="quiet"
            label="Undo"
            accessibilityLabel={`Undo: ${text}`}
            onPress={onUndo}
          />
        </View>
      </View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  text: {
    flex: 1,
  },
  undo: {
    borderRadius: radius.pill,
  },
});
