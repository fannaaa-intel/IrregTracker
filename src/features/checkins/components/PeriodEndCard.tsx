import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { format } from '@/lib/date';
import { typography, useThemeColors } from '@/theme';

import type { PeriodEndQuestion } from '../logic';

type Props = {
  question: PeriodEndQuestion;
  /** Opens today's editor so she can log today's flow. */
  onStillGoing: () => void;
  onEnded: () => void;
};

/** Home: "Still on your period?" a day or two after the last logged day, so its end gets logged. */
export function PeriodEndCard({ question, onStillGoing, onEnded }: Props) {
  const colors = useThemeColors();
  return (
    <Card>
      <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
        Still on your period?
      </Text>
      <Text style={[typography.body, { color: colors.textMuted }]}>
        Your last logged period day was{' '}
        {format(question.lastDay, { month: 'long', withWeekday: true })}. Logging every day keeps
        your period length accurate.
      </Text>
      <Button label="Yes, log today" onPress={onStillGoing} />
      <Button variant="quiet" label="No, it ended" onPress={onEnded} />
    </Card>
  );
}
