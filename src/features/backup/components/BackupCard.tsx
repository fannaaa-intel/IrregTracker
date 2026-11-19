import { ShieldCheck } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { spacing, typography, useThemeColors } from '@/theme';

import { backupNudgeText, type BackupNudge } from '../reminder';

type Props = {
  nudge: BackupNudge;
  onBackUp: () => void;
  onNotNow: () => void;
};

/** Home: a calm monthly reminder to save a backup. Shown only when no check-in or flag is waiting. */
export function BackupCard({ nudge, onBackUp, onNotNow }: Props) {
  const colors = useThemeColors();
  return (
    <Card>
      <View style={styles.head}>
        <ShieldCheck size={22} strokeWidth={1.5} color={colors.primary} />
        <Text
          accessibilityRole="header"
          style={[typography.heading, styles.title, { color: colors.text }]}
        >
          Back up your cycles
        </Text>
      </View>
      <Text style={[typography.body, { color: colors.textMuted }]}>{backupNudgeText(nudge)}</Text>
      <Button label="Back up now" onPress={onBackUp} />
      <Button variant="quiet" label="Not now" onPress={onNotNow} />
    </Card>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
});
