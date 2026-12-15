import { PenLine } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CardHeader } from '@/components/CardHeader';
import { format } from '@/lib/date';
import { radius, spacing, touchTarget, typography, useThemeColors } from '@/theme';

import { feelingsToShow } from '../logic';

type Props = {
  entries: readonly { date: string; body: string }[];
  /** Opens the day editor, to read or change that day's words. */
  onOpenDay: (date: string) => void;
};

/** History: what she wrote under "How you feel", newest first. Hidden with nothing written. */
export function FeelingsCard({ entries, onOpenDay }: Props) {
  const colors = useThemeColors();
  const [expanded, setExpanded] = useState(false);
  const { shown, more } = feelingsToShow(entries, expanded);
  if (shown.length === 0) return null;

  return (
    <Card>
      <CardHeader icon={PenLine} title="How you've felt" hint="Tap a day to read or change it" />
      <View style={styles.list}>
        {shown.map((entry) => {
          const day = format(entry.date, { withYear: true });
          return (
            <Pressable
              key={entry.date}
              onPress={() => onOpenDay(entry.date)}
              accessibilityRole="button"
              accessibilityLabel={`${day}: ${entry.body}`}
              accessibilityHint="Opens this day to read or change it"
              style={({ pressed }) => [
                styles.row,
                { backgroundColor: pressed ? colors.surfaceTint : colors.bg },
              ]}
            >
              <Text style={[typography.label, { color: colors.text }]}>{day}</Text>
              <Text style={[typography.body, { color: colors.textMuted }]}>{entry.body}</Text>
            </Pressable>
          );
        })}
      </View>
      {more > 0 || expanded ? (
        <View style={styles.toggle}>
          <Button
            variant="quiet"
            label={expanded ? 'Show fewer' : `Show all (${more} more)`}
            onPress={() => setExpanded((open) => !open)}
          />
        </View>
      ) : null}
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        In your own words, from the day editor. Only you can see this.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  row: {
    minHeight: touchTarget,
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  toggle: {
    alignItems: 'flex-start',
  },
});
