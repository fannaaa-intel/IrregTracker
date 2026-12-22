import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { UndoBar } from '@/components/UndoBar';
import { ScreenTitle } from '@/components/ScreenTitle';
import { TabScreen } from '@/components/TabScreen';
import { CalendarKey } from '@/features/logging/components/CalendarKey';
import { CalendarMonth } from '@/features/logging/components/CalendarMonth';
import { LayerChips } from '@/features/logging/components/LayerChips';
import { MonthSwiper } from '@/features/logging/components/MonthSwiper';
import { MultiDayBar } from '@/features/logging/components/MultiDayBar';
import { useCalendar } from '@/features/logging/hooks';
import { useMultiLog } from '@/features/logging/multi-hooks';
import { MonthReportCard } from '@/features/reports/components/MonthReportCard';
import { useToday } from '@/lib/use-today';
import { spacing, typography, useThemeColors } from '@/theme';

export default function CalendarScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const calendar = useCalendar(useToday());
  const multi = useMultiLog();
  const backfill = calendar.mode === 'backfill';
  // Onboarding opens the calendar with ?backfill=1 to start straight in multi-select mode,
  // adding period days.
  const params = useLocalSearchParams<{ backfill?: string }>();
  const { startBackfill } = calendar;
  const { setKind } = multi;
  useEffect(() => {
    if (params.backfill !== '1') return;
    setKind('period');
    startBackfill();
    router.setParams({ backfill: undefined });
  }, [params.backfill, startBackfill, setKind, router]);

  const saveSelected = async () => {
    if (await multi.save(calendar.selectedDates)) calendar.cancelBackfill();
  };

  const onDayPress = (date: string) => {
    if (backfill) calendar.toggleSelected(date);
    else router.push({ pathname: '/log/[date]', params: { date } });
  };

  const bars = (
    <>
      {backfill ? (
        <MultiDayBar
          selectedCount={calendar.selectedCount}
          choice={multi.choice}
          canSave={multi.canSave(calendar.selectedCount)}
          onKindChange={multi.setKind}
          onFlowChange={multi.setFlow}
          onToggleSymptom={multi.toggleSymptom}
          onMucusChange={multi.setMucusType}
          onSave={() => void saveSelected()}
          onCancel={calendar.cancelBackfill}
        />
      ) : null}
      {!backfill && multi.last !== null ? (
        <UndoBar
          id={multi.last.id}
          text={multi.last.text}
          onUndo={() => void multi.undo()}
          onHide={multi.dismissLast}
        />
      ) : null}
    </>
  );

  return (
    <TabScreen title="Calendar" contentStyle={styles.content} overlay={bars}>
      <View style={styles.header}>
        <ScreenTitle subtitle="Your days, month by month">Calendar</ScreenTitle>
        {backfill ? null : (
          <Button variant="quiet" label="Log several days" onPress={calendar.startBackfill} />
        )}
      </View>
      {backfill ? (
        <Text style={[typography.body, { color: colors.textMuted }]}>
          Tap days to select them, then choose what to add. You can move between months.
        </Text>
      ) : (
        <LayerChips
          visible={calendar.visible}
          onToggle={calendar.toggleLayer}
          showFertile={calendar.showFertile}
        />
      )}
      {/* The month sits on its own raised sheet; only the month inside slides when it changes. */}
      <Card style={styles.sheet}>
        <View style={styles.clip}>
          <MonthSwiper
            monthKey={calendar.monthKey}
            onPrev={calendar.goPrev}
            onNext={calendar.goNext}
            canGoNext={calendar.canGoNext}
          >
            <CalendarMonth
              grid={calendar.grid}
              onDayPress={onDayPress}
              onPrevMonth={calendar.goPrev}
              onNextMonth={calendar.goNext}
              canGoNext={calendar.canGoNext}
              onToday={calendar.isCurrentMonth ? undefined : calendar.goToday}
            />
          </MonthSwiper>
        </View>
      </Card>
      {backfill ? null : (
        <Text style={[typography.caption, styles.hint, { color: colors.textMuted }]}>
          Swipe to change month. Tap any past day to log your period, how you feel, sex or a note.
        </Text>
      )}
      {backfill ? null : (
        <CalendarKey showFertile={calendar.showFertile} showLater={calendar.showLater} />
      )}
      {!backfill && calendar.report !== null ? <MonthReportCard report={calendar.report} /> : null}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  hint: {
    textAlign: 'center',
  },
  // Slim side padding so day circles keep their full 44 pt on most phones.
  sheet: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.md,
  },
  clip: {
    overflow: 'hidden',
  },
});
