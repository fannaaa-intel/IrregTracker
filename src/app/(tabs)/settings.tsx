import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScreenTitle } from '@/components/ScreenTitle';
import { TabScreen } from '@/components/TabScreen';
import { AppearanceSection } from '@/features/appearance/components/AppearanceSection';
import { AppLockSection, YourDataSection } from '@/features/privacy/components/PrivacySections';
import { CycleSettingsCards } from '@/features/reminders/components/CycleSettingsCards';
import { KindNotesSection } from '@/features/reminders/components/KindNotesSection';
import { HolidayLookSection } from '@/features/seasonal/components/HolidayLookCard';
import { UpdateRow } from '@/features/updates/components/UpdateRow';
import { spacing, typography, useThemeColors } from '@/theme';

export default function SettingsScreen() {
  const colors = useThemeColors();
  const router = useRouter();

  return (
    <TabScreen title="Settings" contentStyle={styles.content}>
      <ScreenTitle subtitle="Reminders, privacy and your data">Settings</ScreenTitle>

      <AppearanceSection />
      <HolidayLookSection />
      <CycleSettingsCards />
      <KindNotesSection />
      <AppLockSection />
      <YourDataSection />

      <Card>
        <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
          App
        </Text>
        <UpdateRow />
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          The app looks for a new version between 8 PM and midnight while it&apos;s open. It only
          downloads app code. Your data never leaves this phone.
        </Text>
      </Card>

      <Card>
        <Text accessibilityRole="header" style={[typography.heading, { color: colors.text }]}>
          About
        </Text>
        <Text style={[typography.body, { color: colors.text }]}>
          Cycle Tracker is not a medical device and is not a form of contraception. Predictions,
          fertile days and ovulation are estimates from your own past cycles.
        </Text>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          If something about your cycle worries you, it can be worth talking to a doctor.
        </Text>
        <Button
          variant="quiet"
          label="See the welcome again"
          onPress={() => router.push('/onboarding')}
        />
      </Card>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
});
