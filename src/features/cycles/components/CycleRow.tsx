import { ChevronRight, Tag } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { format } from '@/lib/date';
import { fontFamily, radius, spacing, touchTarget, typography, useThemeColors } from '@/theme';

import { tagLabel, type TagReason } from '../tags';

const BADGE = touchTarget + spacing.xs; // 48
const BADGE_TEXT_SCALE = 1.2; // the badge is a fixed circle, so its text grows only a little

type Props = {
  start: string;
  /** Closed cycles have a length; the current cycle has a day number instead. */
  length: number | null;
  day: number | null;
  periodLength: number;
  tag: TagReason | null;
  needsConfirmation: boolean;
  onPress: () => void;
};

/**
 * One cycle in History's list: a round badge with its length ("28 days") or, for the current
 * cycle, today's day ("Day 12", ringed), the start date, the period length and any tag.
 */
export function CycleRow({
  start,
  length,
  day,
  periodLength,
  tag,
  needsConfirmation,
  onPress,
}: Props) {
  const colors = useThemeColors();
  const current = length === null;
  const title = current ? 'Current cycle' : `${length} days`;
  const started = `Started ${format(start, { withYear: true })}`;
  const period = `period ${periodLength} ${periodLength === 1 ? 'day' : 'days'}`;
  const detail = [started, current && day !== null ? `day ${day}` : null, period]
    .filter(Boolean)
    .join(' · ');
  const spoken = [
    title,
    detail,
    tag === null ? null : `tagged ${tagLabel[tag]}`,
    needsConfirmation ? 'needs a check' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint="Opens cycle details"
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceTint : 'transparent' },
      ]}
    >
      <View
        style={[
          styles.badge,
          current
            ? { borderWidth: 1.5, borderColor: colors.primary }
            : { backgroundColor: colors.surfaceTint },
        ]}
      >
        {current ? (
          <Text maxFontSizeMultiplier={BADGE_TEXT_SCALE} style={badgeUnit(colors.primaryDeep)}>
            Day
          </Text>
        ) : null}
        <Text
          maxFontSizeMultiplier={BADGE_TEXT_SCALE}
          style={[typography.label, styles.badgeNumber, { color: colors.primaryDeep }]}
        >
          {current ? (day ?? '–') : length}
        </Text>
        {current ? null : (
          <Text maxFontSizeMultiplier={BADGE_TEXT_SCALE} style={badgeUnit(colors.primaryDeep)}>
            days
          </Text>
        )}
      </View>
      <View style={styles.text}>
        <Text style={[typography.label, { color: colors.text }]}>
          {current ? title : format(start, { withYear: true })}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {current ? `${started} · ${period}` : `${title} · ${period}`}
        </Text>
        {needsConfirmation ? (
          <Text style={[typography.caption, { color: colors.notice }]}>
            Very short. Tap to check it.
          </Text>
        ) : null}
        {tag !== null ? (
          <View style={[styles.tag, { backgroundColor: colors.surfaceTint }]}>
            <Tag size={spacing.md} strokeWidth={1.75} color={colors.primaryDeep} />
            <Text style={[typography.caption, { color: colors.primaryDeep }]}>{tagLabel[tag]}</Text>
          </View>
        ) : null}
      </View>
      <ChevronRight size={spacing.lg + 4} strokeWidth={1.5} color={colors.textMuted} />
    </Pressable>
  );
}

function badgeUnit(color: string) {
  return [typography.caption, styles.badgeUnit, { color }];
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget + spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeNumber: {
    fontFamily: fontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  badgeUnit: {
    lineHeight: typography.caption.fontSize,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
});
