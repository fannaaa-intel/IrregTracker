// Gentle check-in questions on Home that keep her data accurate. Pure: pass `today` in.
// - "Still on your period?": the last logged period day was 1–2 days ago, so the end may be unlogged.
// - "Was anything different that month?": the latest cycle was far from her usual length, so she
//   can tag it (illness, travel…) and leave it out of predictions.
// Calm questions only: no diagnosis, no alarm (CLAUDE.md §2.3–2.4).
import { diffDays, type LocalDate } from '../../lib/date';
import { median } from '../../lib/stats';
import { countedCycles, type CycleHistory, type CycleTag, type OpenCycle } from '../cycles/logic';
import { MIN_CYCLES_FOR_PREDICTION, PERIOD_MERGE_GAP, VARIATION_FLAG } from '../flags/thresholds';

/** Her usual length comes from up to this many cycles before the one being asked about. */
const USUAL_FROM_CYCLES = 12;

export type PeriodEndQuestion = {
  /** Answering "it ended" stores this id, so the question doesn't come back for this period. */
  id: string;
  /** The last logged day of the current period. */
  lastDay: LocalDate;
};

export type UnusualCycleQuestion = {
  id: string;
  cycleStart: LocalDate;
  length: number;
  /** Median of her other counted cycles, rounded. */
  usual: number;
  direction: 'longer' | 'shorter';
};

export const periodEndId = (periodStart: LocalDate) => `period-end:${periodStart}`;
export const unusualCycleId = (cycleStart: LocalDate) => `unusual-cycle:${cycleStart}`;

/**
 * Asks while logging today would still extend the current period (≤ PERIOD_MERGE_GAP unlogged
 * days since the last one). Null on the last logged day itself, and once she said it ended.
 */
export function periodEndQuestion(
  open: OpenCycle | null,
  today: LocalDate,
  dismissed: readonly string[],
): PeriodEndQuestion | null {
  if (open === null) return null;
  const gap = diffDays(today, open.period.end);
  if (gap < 1 || gap > PERIOD_MERGE_GAP) return null;
  const id = periodEndId(open.start);
  return dismissed.includes(id) ? null : { id, lastDay: open.period.end };
}

/**
 * For the evening reminder: the current period while it may still be going (its last logged day
 * is today or up to PERIOD_MERGE_GAP days ago) and she hasn't said it ended. The reminder fires
 * the evening after the last logged day; logging that day moves it one day on.
 */
export function periodEndReminder(
  open: OpenCycle | null,
  today: LocalDate,
  dismissed: readonly string[],
): { lastDay: LocalDate } | null {
  if (open === null || dismissed.includes(periodEndId(open.start))) return null;
  const gap = diffDays(today, open.period.end);
  return gap >= 0 && gap <= PERIOD_MERGE_GAP ? { lastDay: open.period.end } : null;
}

/**
 * The latest closed cycle, when it differs from her usual length by VARIATION_FLAG+ days (the
 * same line HEALTH_RULES.md uses for "irregular"). Needs MIN_CYCLES_FOR_PREDICTION other counted
 * cycles to know what usual is. Skipped once tagged, answered, or while it awaits a short-cycle
 * confirmation (that question comes first).
 */
export function unusualCycleQuestion(
  history: CycleHistory,
  tags: readonly CycleTag[],
  dismissed: readonly string[],
): UnusualCycleQuestion | null {
  const [latest, ...older] = history.closed;
  if (latest === undefined || latest.needsConfirmation) return null;
  if (tags.some((tag) => tag.cycleStart === latest.start)) return null;
  const id = unusualCycleId(latest.start);
  if (dismissed.includes(id)) return null;

  const others = countedCycles(older, tags)
    .slice(0, USUAL_FROM_CYCLES)
    .map((cycle) => cycle.length);
  if (others.length < MIN_CYCLES_FOR_PREDICTION) return null;
  const usual = median(others);
  const difference = latest.length - usual;
  if (Math.abs(difference) < VARIATION_FLAG) return null;
  return {
    id,
    cycleStart: latest.start,
    length: latest.length,
    usual: Math.round(usual),
    direction: difference > 0 ? 'longer' : 'shorter',
  };
}

export type CheckIn =
  | { kind: 'period-end'; question: PeriodEndQuestion }
  | { kind: 'unusual-cycle'; question: UnusualCycleQuestion };

/** The one check-in Home shows, most time-sensitive first, or null. */
export function pickCheckIn(
  history: CycleHistory,
  tags: readonly CycleTag[],
  today: LocalDate,
  dismissed: readonly string[],
): CheckIn | null {
  const periodEnd = periodEndQuestion(history.open, today, dismissed);
  if (periodEnd !== null) return { kind: 'period-end', question: periodEnd };
  const unusual = unusualCycleQuestion(history, tags, dismissed);
  if (unusual !== null) return { kind: 'unusual-cycle', question: unusual };
  return null;
}
