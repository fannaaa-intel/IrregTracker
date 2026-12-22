import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { StackScreen } from '@/components/StackScreen';
import { CycleDetail } from '@/features/cycles/components/CycleDetail';
import { useCycleActions, useCycleOverview } from '@/features/cycles/hooks';
import { useToday } from '@/lib/use-today';
import { spacing } from '@/theme';

/** Cycle detail + tagging (PLAN.md §7). `id` is the cycle's start date. */
export default function CycleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const overview = useCycleOverview(useToday());
  const actions = useCycleActions();

  if (overview === undefined) return null;
  const { history, tags, day } = overview;
  const closed = history.closed.find((cycle) => cycle.start === id);
  const open = history.open?.start === id ? history.open : null;
  // The cycle can disappear if its days were edited; go back to History then.
  if (closed === undefined && open === null) return <Redirect href="/history" />;

  const start = closed?.start ?? open!.start;
  const stored = tags.find((tag) => tag.cycleStart === start);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/history'));

  return (
    <StackScreen contentStyle={styles.content}>
      <CycleDetail
        start={start}
        nextStart={closed?.nextStart ?? null}
        length={closed?.length ?? null}
        day={closed === undefined ? day : null}
        period={closed?.period ?? open!.period}
        tag={stored === undefined ? null : { reason: stored.reason, exclude: stored.exclude }}
        needsConfirmation={closed?.needsConfirmation ?? false}
        onBack={back}
        onTagChange={(reason) =>
          reason === null
            ? actions.removeTag(stored?.storedAs ?? start)
            : actions.setTag(start, reason, stored?.exclude ?? true, stored?.storedAs)
        }
        onExcludeChange={(exclude) => {
          if (stored !== undefined) actions.setTag(start, stored.reason, exclude, stored.storedAs);
        }}
        onConfirmShort={() => actions.confirmShortCycle(start)}
        onOpenCalendar={() => router.navigate('/calendar')}
      />
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
