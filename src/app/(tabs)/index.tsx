import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DriftBlob } from '@/components/DriftBlob';
import { FadeIn } from '@/components/FadeIn';
import { TabScreen } from '@/components/TabScreen';
import { BackupCard } from '@/features/backup/components/BackupCard';
import { useBackupReminder } from '@/features/backup/reminder-hooks';
import { CheckInCard } from '@/features/checkins/components/CheckInCard';
import { useCheckIn } from '@/features/checkins/hooks';
import { CycleRing } from '@/features/cycles/components/CycleRing';
import { useCycleOverview, useFertileDaysOn } from '@/features/cycles/hooks';
import { ringModel } from '@/features/cycles/summary';
import { FertilityCard } from '@/features/fertility/components/FertilityCard';
import { FlagCard } from '@/features/flags/components/FlagCard';
import { useFlagCard } from '@/features/flags/hooks';
import { LogToday } from '@/features/home/components/LogToday';
import { MoreAboutCycle } from '@/features/home/components/MoreAboutCycle';
import { NoteCard } from '@/features/home/components/NoteCard';
import { PhaseChip } from '@/features/home/components/PhaseChip';
import { WeekStrip } from '@/features/home/components/WeekStrip';
import { useTodayLog, useWeekStrip } from '@/features/home/hooks';
import { greetingFor, logButtonLabel, phaseHint } from '@/features/home/logic';
import { symptomPatterns, usualSymptomsText } from '@/features/insights/logic';
import { useOnboardingState } from '@/features/onboarding/hooks';
import { PhaseCard } from '@/features/phases/components/PhaseCard';
import { cyclePhase } from '@/features/phases/logic';
import { PredictionCard } from '@/features/prediction/components/PredictionCard';
import { phraseForDay } from '@/features/reminders/logic';
import { Baubles } from '@/features/seasonal/components/Baubles';
import { HolidayPill } from '@/features/seasonal/components/HolidayPill';
import { RingScene } from '@/features/seasonal/components/RingScene';
import { TitleMark } from '@/features/seasonal/components/TitleMark';
import { holidayGreeting } from '@/features/seasonal/logic';
import { useHolidayLook } from '@/features/seasonal/store';
import { useSymptomEntries } from '@/features/symptoms/hooks';
import { format } from '@/lib/date';
import { useHour, useToday } from '@/lib/use-today';
import { spacing, typography, useThemeColors } from '@/theme';

// Home, simplified: week strip → ring → one big log button → at most one card (check-in, else
// flag, else backup reminder) → next period. Phase and fertile details fold into "More about
// this cycle".
export default function HomeScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const today = useToday();
  const hello = greetingFor(useHour());
  const overview = useCycleOverview(today);
  const { flag, dismiss } = useFlagCard(overview, today);
  const { checkIn, answer, tag } = useCheckIn(overview, today);
  const backup = useBackupReminder(today);
  const onboarding = useOnboardingState();
  const fertileOn = useFertileDaysOn() === true;
  const todayLog = useTodayLog(today);
  const strip = useWeekStrip(today, overview, fertileOn);
  const symptoms = useSymptomEntries();
  const holiday = useHolidayLook();
  const greeting = holiday ? holidayGreeting(today) : null;

  const logDay = (date: string) => router.push({ pathname: '/log/[date]', params: { date } });
  const logToday = () => logDay(today);
  const open = overview?.history.open ?? null;
  // Shown with an estimate, or with a calm reason (late, irregular). Hidden while learning, and
  // when she uses birth control or medicine that changes her cycle (Settings explains why).
  const fertileStatus = overview?.fertileStatus;
  const showFertile =
    fertileOn &&
    fertileStatus !== undefined &&
    fertileStatus.state !== 'learning' &&
    fertileStatus.state !== 'medicine';
  const phase = overview === undefined ? null : cyclePhase(today, open, overview.fertileStatus);
  const hint =
    overview === undefined
      ? null
      : phaseHint({
          today,
          prediction: overview.prediction,
          open,
          fertile: fertileOn ? overview.fertile : null,
        });
  const usualSymptoms =
    overview === undefined || symptoms === undefined
      ? null
      : usualSymptomsText(symptomPatterns(overview.history, symptoms), overview.prediction, today);
  // On a possible fertile day the chip says so, so the card (and its "not contraception" line)
  // stays in view instead of folding away.
  const fertileToday = hint?.kind === 'fertile' || hint?.kind === 'ovulation';
  const ring =
    overview !== undefined && open !== null
      ? ringModel(open, overview.prediction, today, overview.summary?.typical ?? null)
      : null;

  if (onboarding === 'loading') return null;
  if (onboarding === 'needed') return <Redirect href="/onboarding" />;

  const fertileCard = showFertile ? (
    <FertilityCard status={fertileStatus} testing={overview?.lhTesting} today={today} />
  ) : null;

  return (
    <TabScreen
      title={hello}
      contentStyle={styles.content}
      backdrop={
        <>
          <DriftBlob size={260} style={styles.blob} />
          {holiday ? <Baubles /> : null}
        </>
      }
    >
      <FadeIn style={styles.header}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {format(today, { month: 'long', withWeekday: true })}
        </Text>
        <View style={styles.titleRow}>
          <Text
            accessibilityRole="header"
            style={[typography.largeTitle, styles.greeting, { color: colors.text }]}
          >
            {hello}
          </Text>
          <TitleMark size={spacing.xl} />
        </View>
        {greeting !== null ? <HolidayPill greeting={greeting} /> : null}
      </FadeIn>

      {strip !== undefined ? (
        <FadeIn index={1}>
          <WeekStrip days={strip} onDayPress={logDay} />
        </FadeIn>
      ) : null}

      {overview === undefined ? null : open === null ? (
        <FadeIn index={2}>
          <Card>
            <Text style={[typography.heading, { color: colors.text }]}>Nothing logged yet</Text>
            <Text style={[typography.body, { color: colors.textMuted }]}>
              Log today, or add your last few periods so predictions can start sooner.
            </Text>
            <Button label="Log today" onPress={logToday} />
            <Button
              variant="quiet"
              label="Add past periods"
              onPress={() => router.navigate('/calendar')}
            />
          </Card>
        </FadeIn>
      ) : (
        <>
          {ring !== null ? (
            <FadeIn index={2} style={styles.ringBlock}>
              <CycleRing model={ring} scene={holiday ? <RingScene /> : undefined} />
              {hint !== null ? <PhaseChip hint={hint} /> : null}
            </FadeIn>
          ) : null}
          {todayLog !== undefined ? (
            <FadeIn index={3}>
              <LogToday
                label={logButtonLabel(open, today, todayLog.flow)}
                log={todayLog}
                onPress={logToday}
              />
            </FadeIn>
          ) : null}
          {checkIn !== null ? (
            <FadeIn index={4}>
              <CheckInCard
                checkIn={checkIn}
                onLogToday={logToday}
                onAnswer={(id) => void answer(id)}
                onTag={(start, reason) => void tag(start, reason)}
              />
            </FadeIn>
          ) : flag !== null ? (
            <FadeIn index={4}>
              <FlagCard
                flag={flag}
                onWhy={() => router.push({ pathname: '/flag/[type]', params: { type: flag.type } })}
                onDismiss={() => void dismiss(flag.id)}
              />
            </FadeIn>
          ) : backup.nudge != null ? (
            <FadeIn index={4}>
              <BackupCard
                nudge={backup.nudge}
                onBackUp={() => router.push('/backup/export')}
                onNotNow={() => void backup.snooze()}
              />
            </FadeIn>
          ) : null}
          <FadeIn index={5}>
            <PredictionCard
              prediction={overview.prediction}
              later={overview.later}
              record={overview.record}
              usualSymptoms={usualSymptoms}
              onLogMissedStart={() => router.navigate('/calendar')}
            />
          </FadeIn>
          {fertileToday && fertileCard !== null ? <FadeIn index={5}>{fertileCard}</FadeIn> : null}
          {phase !== null || (!fertileToday && fertileCard !== null) ? (
            <MoreAboutCycle>
              {phase !== null ? <PhaseCard info={phase} /> : null}
              {fertileToday ? null : fertileCard}
            </MoreAboutCycle>
          ) : null}
        </>
      )}
      <FadeIn index={6}>
        <NoteCard phrase={phraseForDay(today)} />
      </FadeIn>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  blob: {
    top: -spacing.xxxl * 1.5,
    right: -spacing.xxxl * 1.5,
  },
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  header: {
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  greeting: {
    flexShrink: 1,
  },
  ringBlock: {
    gap: spacing.lg,
  },
});
