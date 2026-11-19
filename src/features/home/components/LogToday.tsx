import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { spacing, typography, useThemeColors } from '@/theme';

import { todayLines, type TodayLog } from '../logic';

type Props = {
  /** From logButtonLabel: "Log period", "Log today's flow" or "Edit today". */
  label: string;
  log: TodayLog;
  onPress: () => void;
};

/** Home: the one big button under the ring, with what's already logged today under it. */
export function LogToday({ label, log, onPress }: Props) {
  const colors = useThemeColors();
  const lines = todayLines(log);

  return (
    <View style={styles.wrap}>
      <Button label={label} onPress={onPress} />
      <Text style={[typography.caption, styles.caption, { color: colors.textMuted }]}>
        {lines.length === 0
          ? 'Flow, symptoms, sex and a note, all in one place.'
          : `Today: ${lines.join(' · ')}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  caption: {
    textAlign: 'center',
  },
});
