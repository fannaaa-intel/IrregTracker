import { useRouter } from 'expo-router';
import { CalendarPlus, ChartColumn } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CardHeader } from '@/components/CardHeader';
import { FadeIn } from '@/components/FadeIn';
import { ScreenTitle } from '@/components/ScreenTitle';
import { TabScreen } from '@/components/TabScreen';
import { CycleBarChart } from '@/features/cycles/components/CycleBarChart';
import { CycleList } from '@/features/cycles/components/CycleList';
import { StatsRow } from '@/features/cycles/components/StatsRow';
import { useCycleOverview } from '@/features/cycles/hooks';
import { countedCycles } from '@/features/cycles/logic';
import { FeelingsCard } from '@/features/feelings/components/FeelingsCard';
import { useFeelings } from '@/features/feelings/hooks';
import { feelingsToShow } from '@/features/feelings/logic';
import { PatternsCard } from '@/features/insights/components/PatternsCard';
import { symptomPatterns } from '@/features/insights/logic';
import { DoctorSummaryLink } from '@/features/reports/components/DoctorSummaryLink';
import { useSymptomEntries } from '@/features/symptoms/hooks';
import { useToday } from '@/lib/use-today';
import { spacing, typography, useThemeColors } from '@/theme';

// History, top to bottom: overview tiles → cycle lengths chart → doctor summary → patterns →
// own-words feelings → the cycle list (newest first, the rest behind "Show all").
export default function HistoryScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const overview = useCycleOverview(useToday());
  const symptoms = useSymptomEntries();
  const feelings = useFeelings();

  const openCycle = (start: string) =>
    router.push({ pathname: '/cycle/[id]', params: { id: start } });
  const openDay = (date: string) => router.push({ pathname: '/log/[date]', params: { date } });
  // The card hides itself with nothing written; skip it here too so it leaves no empty gap.
  const feelingsCard =
    feelings !== undefined && feelingsToShow(feelings, false).shown.length > 0 ? (
      <FeelingsCard entries={feelings} onOpenDay={openDay} />
    ) : null;

  let body = null;
  if (overview !== undefined) {
    const { history, tags, summary, day } = overview;
    const tagByStart = new Map(tags.map((tag) => [tag.cycleStart, tag.reason]));
    const counted = new Set(countedCycles(history.closed, tags).map((cycle) => cycle.start));
    const notCounted = new Set(
      history.closed.filter((cycle) => !counted.has(cycle.start)).map((cycle) => cycle.start),
    );

    body =
      history.closed.length === 0 ? (
        <>
          <FadeIn index={1}>
            <Card>
              <CardHeader icon={CalendarPlus} title="No cycles yet" />
              <Text style={[typography.body, { color: colors.textMuted }]}>
                Your history appears once two periods are logged. Add past periods from the calendar
                to get started.
              </Text>
              <Button label="Open calendar" onPress={() => router.navigate('/calendar')} />
            </Card>
          </FadeIn>
          {feelingsCard !== null ? <FadeIn index={2}>{feelingsCard}</FadeIn> : null}
        </>
      ) : (
        <>
          {summary !== null ? (
            <FadeIn index={1}>
              <StatsRow summary={summary} />
            </FadeIn>
          ) : null}
          <FadeIn index={2}>
            <Card>
              <CardHeader icon={ChartColumn} title="Cycle lengths" />
              <CycleBarChart
                cycles={history.closed}
                notCounted={notCounted}
                typical={summary?.typical ?? null}
              />
            </Card>
          </FadeIn>
          <FadeIn index={3}>
            <DoctorSummaryLink onPress={() => router.push('/summary')} />
          </FadeIn>
          {symptoms !== undefined ? (
            <FadeIn index={4}>
              <PatternsCard patterns={symptomPatterns(history, symptoms)} />
            </FadeIn>
          ) : null}
          {feelingsCard !== null ? <FadeIn index={5}>{feelingsCard}</FadeIn> : null}
          <FadeIn index={6}>
            <CycleList
              open={history.open}
              day={day}
              closed={history.closed}
              tagByStart={tagByStart}
              onOpen={openCycle}
            />
          </FadeIn>
        </>
      );
  }

  return (
    <TabScreen title="History" contentStyle={styles.content}>
      <FadeIn>
        <ScreenTitle subtitle="Your past cycles and patterns">History</ScreenTitle>
      </FadeIn>
      {body}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
});
