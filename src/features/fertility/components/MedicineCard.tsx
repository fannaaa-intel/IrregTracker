import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { spacing, typography, useThemeColors } from '@/theme';

import { MEDICINE_OFF, MEDICINE_ON, MEDICINE_QUESTION } from '../copy';

type Props = {
  on: boolean;
  onChange: (on: boolean) => void;
};

/** Settings → Birth control and medicine. Yes hides fertile days, ovulation and phases. */
export function MedicineCard({ on, onChange }: Props) {
  const colors = useThemeColors();
  return (
    <Card>
      <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
        Birth control and medicine
      </Text>
      <Text style={[typography.body, { color: colors.text }]}>{MEDICINE_QUESTION}</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={MEDICINE_QUESTION}
        style={styles.row}
      >
        <Chip
          label="No"
          selected={!on}
          accessibilityRole="radio"
          onPress={() => {
            if (on) onChange(false);
          }}
        />
        <Chip
          label="Yes"
          selected={on}
          accessibilityRole="radio"
          onPress={() => {
            if (!on) onChange(true);
          }}
        />
      </View>
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        {on ? MEDICINE_ON : MEDICINE_OFF}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
