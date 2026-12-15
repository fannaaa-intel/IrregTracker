import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { radius, spacing, typography, useThemeColors } from '@/theme';

import { NOTE_COUNTER_FROM, NOTE_MAX_LENGTH, normalizeNote, remainingText } from '../logic';

/** Saves this long after she stops typing, again when the field loses focus, and on close. */
const SAVE_DELAY_MS = 800;

type Props = {
  /** The saved text ('' when none). */
  initial: string;
  onSave: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
  maxLength?: number;
  /** Show "N characters left" from this length on. */
  counterFrom?: number;
  /** A shorter box, for one or two lines. */
  compact?: boolean;
};

/** A soft multi-line text box. No save button: it keeps itself. */
export function NoteField({
  initial,
  onSave,
  placeholder = 'Anything worth remembering about today',
  accessibilityLabel = 'Note for this day',
  maxLength = NOTE_MAX_LENGTH,
  counterFrom = NOTE_COUNTER_FROM,
  compact = false,
}: Props) {
  const colors = useThemeColors();
  const [text, setText] = useState(initial);
  const [focused, setFocused] = useState(false);
  const lastSaved = useRef(normalizeNote(initial, maxLength));
  // The latest text and save, so closing the editor mid-typing still saves (no lost words).
  const latest = useRef({ text, onSave, maxLength });
  useEffect(() => {
    latest.current = { text, onSave, maxLength };
  });

  const saveIfChanged = () => {
    const { text: value, onSave: save, maxLength: max } = latest.current;
    const next = normalizeNote(value, max);
    if (next === lastSaved.current) return;
    lastSaved.current = next;
    save(value);
  };

  useEffect(() => {
    const timer = setTimeout(saveIfChanged, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
    // Only the text restarts the timer; saveIfChanged reads the latest values from a ref.
  }, [text]);

  // Flush a pending save when the field goes away (Done or Close right after typing).
  useEffect(() => () => saveIfChanged(), []);

  const remaining = remainingText(text, maxLength, counterFrom);

  return (
    <View style={styles.wrap}>
      <TextInput
        value={text}
        onChangeText={setText}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          saveIfChanged();
        }}
        multiline
        maxLength={maxLength}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={accessibilityLabel}
        textAlignVertical="top"
        style={[
          typography.body,
          styles.input,
          compact ? styles.compact : null,
          {
            color: colors.text,
            backgroundColor: colors.surface,
            borderColor: focused ? colors.primary : colors.border,
          },
        ]}
      />
      {remaining !== null ? (
        <Text style={[typography.caption, styles.counter, { color: colors.textMuted }]}>
          {remaining}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  input: {
    minHeight: spacing.xxxl * 2,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  compact: {
    minHeight: spacing.xxxl + spacing.lg,
  },
  counter: {
    alignSelf: 'flex-end',
  },
});
