import { StyleSheet, Switch, Text, View } from 'react-native';

import { Snowflake } from '@/components/Ornaments';
import { Card } from '@/components/Card';
import { spacing, typography, useThemeColors } from '@/theme';

import { HOLIDAY_SEASON_LABEL } from '../logic';
import { setHolidayLook, useHolidayLookEnabled, useHolidaySeason } from '../store';

type Props = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
};

/** Settings → Holiday look: festive colours and snow, switchable off. */
export function HolidayLookCard({ enabled, onToggle }: Props) {
  const colors = useThemeColors();
  return (
    <Card>
      <View style={styles.head}>
        <View style={styles.headText}>
          <View style={styles.titleRow}>
            <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
              Holiday look
            </Text>
            <Snowflake size={spacing.lg} color={colors.gold} />
          </View>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Festive colors and gentle snow, {HOLIDAY_SEASON_LABEL}. It ends by itself.
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          accessibilityLabel="Holiday look"
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.surface}
        />
      </View>
    </Card>
  );
}

/** Shown only during the season; after Jan 4 there's nothing to switch. */
export function HolidayLookSection() {
  const inSeason = useHolidaySeason();
  const enabled = useHolidayLookEnabled();
  if (!inSeason) return null;
  return <HolidayLookCard enabled={enabled} onToggle={setHolidayLook} />;
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headText: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
