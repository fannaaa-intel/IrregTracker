import type { LocalDate } from '../../lib/date';
import type { CycleOverview } from '../cycles/hooks';
import { usePeriodDays } from '../cycles/hooks';
import { useDayIntimacy, useIntimacyEntries } from '../intimacy/hooks';
import { useDayFlow } from '../logging/hooks';
import { useDaySymptoms, useSymptomEntries } from '../symptoms/hooks';
import type { TodayLog } from './logic';
import { weekStrip, type StripDay } from './week';

/** Everything logged on `today`, or undefined while loading. */
export function useTodayLog(today: LocalDate): TodayLog | undefined {
  const flow = useDayFlow(today);
  const { symptoms } = useDaySymptoms(today);
  const { protection } = useDayIntimacy(today);
  if (flow === undefined || symptoms === undefined || protection === undefined) return undefined;
  return { flow, symptoms, protection };
}

/** The 7 days around today for Home's week strip, or undefined while loading. */
export function useWeekStrip(
  today: LocalDate,
  overview: CycleOverview | undefined,
  fertileOn: boolean,
): StripDay[] | undefined {
  const days = usePeriodDays();
  const intimacy = useIntimacyEntries();
  const symptoms = useSymptomEntries();
  if (overview === undefined || days === undefined || intimacy === undefined) return undefined;
  if (symptoms === undefined) return undefined;
  const { prediction } = overview;
  return weekStrip(today, {
    flows: new Map(days.map((day) => [day.date, day.flow])),
    window: prediction.state === 'window' ? prediction.window : null,
    fertile: fertileOn ? overview.fertile : null,
    intimacy: new Set(intimacy.map((e) => e.date)),
    symptoms: new Set(symptoms.map((e) => e.date)),
  });
}
