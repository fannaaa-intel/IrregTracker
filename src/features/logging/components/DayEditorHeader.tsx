import { X } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { format, type LocalDate } from '@/lib/date';
import { spacing, typography, useThemeColors } from '@/theme';

import { SavedNote } from './SavedNote';

type Props = {
  date: LocalDate;
  onClose: () => void;
  /** Goes up after every save, to show a short "Saved". */
  savedVersion: number;
};

/** The day editor's top line: the date, a short "Saved" and Close. Stays put while scrolling. */
export function DayEditorHeader({ date, onClose, savedVersion }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.header}>
      <Text
        accessibilityRole="header"
        style={[typography.title, styles.title, { color: colors.text }]}
      >
        {format(date, { month: 'long', withWeekday: true })}
      </Text>
      <View style={styles.end}>
        <SavedNote version={savedVersion} />
        <IconButton icon={X} accessibilityLabel="Close" onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  end: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    flex: 1,
    paddingTop: spacing.sm,
  },
});
