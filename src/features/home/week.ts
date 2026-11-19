// The week strip at the top of Home: a few days on each side of today. Pure.
// Same cells, marks and labels as the calendar, so the two always agree.
import { addDays, diffDays, weekday, type LocalDate } from '../../lib/date';
import type { Flow } from '../../theme';
import type { DateWindow, DayCell, FertileDays } from '../logging/logic';

/** Days shown before and after today (7 in all). */
export const WEEK_STRIP_SIDE = 3;

export type StripDay = DayCell & { weekday: number };

const within = (date: LocalDate, window: DateWindow | null) =>
  window !== null && date >= window.start && date <= window.end;

export function weekStrip(
  today: LocalDate,
  {
    flows,
    window,
    fertile = null,
    intimacy = new Set(),
    symptoms = new Set(),
  }: {
    flows: ReadonlyMap<LocalDate, Flow>;
    window: DateWindow | null;
    fertile?: FertileDays | null;
    intimacy?: ReadonlySet<LocalDate>;
    symptoms?: ReadonlySet<LocalDate>;
  },
): StripDay[] {
  return Array.from({ length: WEEK_STRIP_SIDE * 2 + 1 }, (_, i) => {
    const date = addDays(today, i - WEEK_STRIP_SIDE);
    const flow = flows.get(date) ?? null;
    return {
      date,
      dayOfMonth: Number(date.slice(8, 10)),
      weekday: weekday(date),
      flow,
      isToday: date === today,
      isFuture: diffDays(date, today) > 0,
      inWindow: flow === null && within(date, window),
      selected: false,
      // Never on logged period days, like the calendar.
      fertility:
        flow !== null
          ? null
          : within(date, fertile?.ovulation ?? null)
            ? 'ovulation'
            : within(date, fertile?.fertile ?? null)
              ? 'fertile'
              : null,
      hasIntimacy: intimacy.has(date),
      hasSymptoms: symptoms.has(date),
    };
  });
}
