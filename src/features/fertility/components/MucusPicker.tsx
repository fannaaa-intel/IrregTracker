import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { spacing, typography, useThemeColors } from '@/theme';

import { MUCUS_TYPES, mucusHint, mucusLabel, type Mucus } from '../mucus';

type Props = {
  value: Mucus | null;
  onChange: (type: Mucus) => void;
  /** Omit to hide "Remove discharge" (e.g. when logging several days). */
  onClear?: () => void;
};

/** Optional: what discharge looked or felt like that day, driest to most fertile-type. */
export function MucusPicker({ value, onChange, onClear }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {MUCUS_TYPES.map((type) => (
          <Chip
            key={type}
            label={mucusLabel[type]}
            accessibilityRole="radio"
            accessibilityLabel={`Discharge, ${mucusLabel[type].toLowerCase()}. ${mucusHint[type]}`}
            selected={value === type}
            onPress={() => onChange(type)}
          />
        ))}
      </View>
      {value !== null ? (
        <>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{mucusHint[value]}</Text>
          {onClear !== undefined ? (
            <View style={styles.clear}>
              <Button variant="quiet" label="Remove discharge" onPress={onClear} />
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  clear: {
    alignItems: 'flex-start',
  },
});
