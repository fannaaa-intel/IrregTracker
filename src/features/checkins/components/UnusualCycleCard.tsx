import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { spacing, typography, useThemeColors } from '@/theme';

import { TAG_REASONS, tagLabel, type TagReason } from '../../cycles/tags';
import type { UnusualCycleQuestion } from '../logic';

type Props = {
  question: UnusualCycleQuestion;
  onTag: (reason: TagReason) => void;
  onNormal: () => void;
};

/**
 * Home: after a cycle far from her usual length, a calm question. Picking a reason tags the
 * cycle, which leaves it out of predictions so one odd month doesn't skew the next window.
 */
export function UnusualCycleCard({ question, onTag, onNormal }: Props) {
  const colors = useThemeColors();
  const { length, usual, direction } = question;

  return (
    <Card>
      <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
        Was anything different that month?
      </Text>
      <Text style={[typography.body, { color: colors.textMuted }]}>
        Your last cycle was {length} days, {direction} than your usual {usual}. Illness, travel,
        stress or a new medicine can all shift timing.
      </Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="What was different"
        style={styles.chips}
      >
        {TAG_REASONS.map((reason) => (
          <Chip
            key={reason}
            label={tagLabel[reason]}
            accessibilityRole="radio"
            selected={false}
            onPress={() => onTag(reason)}
          />
        ))}
      </View>
      <Button variant="quiet" label="No, it was a normal month" onPress={onNormal} />
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        A tagged cycle is left out of predictions. You can change it any time in History.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
