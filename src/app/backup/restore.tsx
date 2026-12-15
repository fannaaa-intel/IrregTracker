import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';

import { StackScreen } from '@/components/StackScreen';
import { IconButton } from '@/components/IconButton';
import { BackupRestore } from '@/features/backup/components/BackupRestore';
import { useBackup } from '@/features/backup/hooks';
import { spacing, typography, useThemeColors } from '@/theme';

export default function BackupRestoreScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const { pickBackupFile, openBackup, restoreBackup } = useBackup();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

  return (
    <StackScreen contentStyle={styles.content}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={back} />
      <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
        Restore a backup
      </Text>
      <BackupRestore
        onPickFile={pickBackupFile}
        onOpen={openBackup}
        onRestore={restoreBackup}
        onDone={back}
      />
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
