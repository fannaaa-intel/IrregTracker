import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { spacing, typography, useThemeColors } from '@/theme';

import {
  basisText,
  between,
  lateHint,
  lateText,
  learningText,
  recordText,
  windowText,
} from '../copy';
import type { Prediction } from '../logic';
import type { DateRange, PredictionRecord } from '../outlook';
import { ConfidenceChip } from './ConfidenceChip';

type Props = {
  prediction: Prediction;
  /** Windows for the periods after this one; the section hides when there are none. */
  later?: readonly DateRange[];
  record?: PredictionRecord | null;
  /** What she usually logs around her period (insights/logic.ts), when it's near. */
  usualSymptoms?: string | null;
  /** While late: opens the calendar so she can log a start she missed. */
  onLogMissedStart?: () => void;
};

/** Next-period window + confidence, or "still learning". Never a single date (CLAUDE.md §2.1). */
export function PredictionCard({
  prediction,
  later = [],
  record = null,
  usualSymptoms = null,
  onLogMissedStart,
}: Props) {
  const colors = useThemeColors();

  if (prediction.state === 'learning') {
    return (
      <Card>
        <Text style={[typography.heading, { color: colors.text }]}>Next period</Text>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          {learningText(prediction)}
        </Text>
      </Card>
    );
  }

  const late = lateText(prediction);
  const hint = lateHint(prediction);
  return (
    <Card>
      <Text style={[typography.caption, { color: colors.textMuted }]}>Next period</Text>
      <Text style={[typography.heading, { color: colors.text }]}>{windowText(prediction)}</Text>
      <ConfidenceChip confidence={prediction.confidence} />
      {late !== null ? (
        <Text style={[typography.body, { color: colors.notice }]}>{late}</Text>
      ) : null}
      {hint !== null ? (
        <Text style={[typography.body, { color: colors.textMuted }]}>{hint}</Text>
      ) : null}
      {late !== null && onLogMissedStart !== undefined ? (
        <Button variant="quiet" label="Log a start I missed" onPress={onLogMissedStart} />
      ) : null}
      {usualSymptoms !== null ? (
        <Text style={[typography.body, { color: colors.text }]}>{usualSymptoms}</Text>
      ) : null}
      {later.length > 0 ? (
        <View style={[styles.later, { borderColor: colors.border }]}>
          <Text style={[typography.label, { color: colors.text }]}>After that, likely between</Text>
          {later.map((range) => (
            <Text key={range.start} style={[typography.body, { color: colors.textMuted }]}>
              {between(range)}
            </Text>
          ))}
        </View>
      ) : null}
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        {basisText(prediction)}
        {record !== null ? ` ${recordText(record)}` : ''}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  later: {
    gap: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
