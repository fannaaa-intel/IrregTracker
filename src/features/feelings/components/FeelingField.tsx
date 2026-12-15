import { StyleSheet, Text, View } from 'react-native';

import { NoteField } from '@/features/notes/components/NoteField';
import { spacing, typography, useThemeColors } from '@/theme';

import { FEELING_COUNTER_FROM, FEELING_MAX_LENGTH } from '../logic';

type Props = {
  /** The saved feeling ('' when none). */
  initial: string;
  onSave: (text: string) => void;
};

/** Optional "in your own words" box under the symptom chips. Saves itself as she types. */
export function FeelingField({ initial, onSave }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      <Text style={[typography.label, { color: colors.textMuted }]}>
        In your own words (optional)
      </Text>
      <NoteField
        initial={initial}
        onSave={onSave}
        placeholder="How are you really feeling today?"
        accessibilityLabel="How you feel, in your own words"
        maxLength={FEELING_MAX_LENGTH}
        counterFrom={FEELING_COUNTER_FROM}
        compact
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
});
