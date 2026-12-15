import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { StackScreen } from '@/components/StackScreen';
import { FlagExplanation } from '@/features/flags/components/FlagExplanation';
import { isFlagType } from '@/features/flags/copy';
import { spacing } from '@/theme';

/** "Why am I seeing this?" for one flag type (PLAN.md §6). */
export default function FlagExplanationScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const router = useRouter();

  if (typeof type !== 'string' || !isFlagType(type)) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <StackScreen contentStyle={styles.content}>
      <FlagExplanation type={type} onBack={back} />
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
