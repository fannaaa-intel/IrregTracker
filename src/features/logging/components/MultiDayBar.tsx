import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { MucusPicker } from '@/features/fertility/components/MucusPicker';
import type { Mucus } from '@/features/fertility/mucus';
import { SymptomPicker } from '@/features/symptoms/components/SymptomPicker';
import type { Symptom } from '@/features/symptoms/logic';
import { radius, spacing, typography, useThemeColors, type Flow } from '@/theme';

import {
  kindHint,
  MULTI_KINDS,
  multiKindLabel,
  saveLabel,
  selectPrompt,
  type MultiChoice,
  type MultiKind,
} from '../multi';
import { FlowPicker } from './FlowPicker';

/** Tall pickers (12 symptoms) scroll inside the bar so the calendar stays visible. */
const PICKER_MAX_HEIGHT = 168;

type Props = {
  selectedCount: number;
  choice: MultiChoice;
  canSave: boolean;
  onKindChange: (kind: MultiKind) => void;
  onFlowChange: (flow: Flow) => void;
  onToggleSymptom: (symptom: Symptom) => void;
  onMucusChange: (type: Mucus) => void;
  onSave: () => void;
  onCancel: () => void;
};

/**
 * Bottom sheet while selecting several calendar days: choose what to add (period flow, symptoms
 * or discharge), then save every selected day at once. Undo follows in the calendar's undo bar.
 */
export function MultiDayBar({
  selectedCount,
  choice,
  canSave,
  onKindChange,
  onFlowChange,
  onToggleSymptom,
  onMucusChange,
  onSave,
  onCancel,
}: Props) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const dayWord = selectedCount === 1 ? 'day' : 'days';

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          paddingBottom: spacing.lg + insets.bottom,
        },
      ]}
    >
      <Text accessibilityLiveRegion="polite" style={[typography.heading, { color: colors.text }]}>
        {selectedCount === 0 ? selectPrompt[choice.kind] : `${selectedCount} ${dayWord} selected`}
      </Text>

      <View accessibilityRole="radiogroup" accessibilityLabel="What to add" style={styles.kinds}>
        {MULTI_KINDS.map((kind) => (
          <Chip
            key={kind}
            label={multiKindLabel[kind]}
            accessibilityRole="radio"
            accessibilityLabel={`Add ${multiKindLabel[kind].toLowerCase()}`}
            selected={choice.kind === kind}
            onPress={() => onKindChange(kind)}
          />
        ))}
      </View>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{kindHint[choice.kind]}</Text>

      <ScrollView style={styles.picker} nestedScrollEnabled showsVerticalScrollIndicator={false}>
        {choice.kind === 'period' ? (
          <FlowPicker value={choice.flow} onChange={onFlowChange} />
        ) : null}
        {choice.kind === 'symptoms' ? (
          <SymptomPicker value={choice.symptoms} onToggle={onToggleSymptom} />
        ) : null}
        {choice.kind === 'discharge' ? (
          <MucusPicker value={choice.type} onChange={onMucusChange} />
        ) : null}
      </ScrollView>

      <View style={styles.actions}>
        <Button variant="quiet" label="Cancel" onPress={onCancel} />
        <Button label={saveLabel(choice, selectedCount)} onPress={onSave} disabled={!canSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  kinds: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  picker: {
    maxHeight: PICKER_MAX_HEIGHT,
    flexGrow: 0,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
