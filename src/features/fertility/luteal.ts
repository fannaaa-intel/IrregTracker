// Her own luteal phase (ovulation → next period), learned from past positive LH tests
// (owner decision, Nov 19, 2026). Pure. The luteal phase is steadier within one person than the
// textbook 14 days suggests across people, so her own number centres the estimate better.
import { diffDays, type LocalDate } from '../../lib/date';
import { median } from '../../lib/stats';
import type { ClosedCycle } from '../cycles/logic';
import {
  FERTILE_CYCLES,
  LUTEAL_MAX,
  LUTEAL_MIN,
  PERSONAL_LUTEAL_CYCLES,
  TYPICAL_LUTEAL,
} from '../flags/thresholds';
import type { TestResult } from './tests';

export type Luteal = {
  /** Days from ovulation to the next period. */
  days: number;
  /** How many cycles it was measured in; 0 = the typical value, not her own. */
  cycles: number;
};

export const TYPICAL: Luteal = { days: TYPICAL_LUTEAL, cycles: 0 };

/** Ovulation is taken as the day after the first positive test (it follows in ~24–36 h). */
export const OVULATION_AFTER_POSITIVE = 1;

function measured(cycle: ClosedCycle, positives: readonly LocalDate[]): number | null {
  const first = positives.find(
    (date) => diffDays(date, cycle.period.end) > 0 && diffDays(cycle.nextStart, date) > 0,
  );
  if (first === undefined) return null;
  const days = diffDays(cycle.nextStart, first) - OVULATION_AFTER_POSITIVE;
  return days >= LUTEAL_MIN && days <= LUTEAL_MAX ? days : null;
}

/**
 * Her luteal phase from the most recent counted cycles (newest first) that had a positive test,
 * once there are PERSONAL_LUTEAL_CYCLES of them; otherwise the typical 14 days.
 */
export function personalLuteal(
  counted: readonly ClosedCycle[],
  tests: readonly { date: LocalDate; result: TestResult }[],
): Luteal {
  const positives = tests
    .filter((t) => t.result === 'positive')
    .map((t) => t.date)
    .sort();
  const values = counted
    .map((cycle) => measured(cycle, positives))
    .filter((days): days is number => days !== null)
    .slice(0, FERTILE_CYCLES);
  if (values.length < PERSONAL_LUTEAL_CYCLES) return TYPICAL;
  return { days: Math.round(median(values)), cycles: values.length };
}

/**
 * How many days to move the calendar formulas: they assume a 14-day luteal phase, so a
 * 12-day one moves every day 2 later (ovulation happens 2 days later in the cycle).
 */
export function lutealShift(luteal: Luteal): number {
  return TYPICAL_LUTEAL - luteal.days;
}
