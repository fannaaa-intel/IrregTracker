import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';

import { StackScreen } from '@/components/StackScreen';
import { IconButton } from '@/components/IconButton';
import { BackupExport } from '@/features/backup/components/BackupExport';
import { useBackup } from '@/features/backup/hooks';
import { spacing, typography, useThemeColors } from '@/theme';

export default function BackupExportScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const { exportBackup } = useBackup();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

  return (
    <StackScreen contentStyle={styles.content}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={back} />
      <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
        Save a backup
      </Text>
      <BackupExport onExport={exportBackup} onDone={back} />
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
