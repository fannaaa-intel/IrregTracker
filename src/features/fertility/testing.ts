// When to use ovulation (LH) test strips this cycle (owner decision, Nov 19, 2026). Pure.
// Start on cycle day (shortest cycle − 17), the usual strip guidance for irregular cycles, and
// keep going until the latest likely ovulation of her longest cycle. Works for irregular cycles
// too: that's when tests help most. Moves with her own luteal phase once it's known.
import { addDays, type LocalDate } from '../../lib/date';
import { countedCycles, type CycleHistory, type CycleTag } from '../cycles/logic';
import {
  FERTILE_CYCLES,
  LH_TEST_MAX_DAYS,
  LH_TEST_START,
  MIN_CYCLES_FOR_PREDICTION,
  OVULATION_LATE,
} from '../flags/thresholds';
import { lutealShift, personalLuteal } from './luteal';
import { positiveTestThisCycle, type TestResult } from './tests';

export type TestingDays = { start: LocalDate; end: LocalDate };

/**
 * The days to test this cycle, both inclusive, or null: before 3 counted cycles, with nothing
 * logged, or once this cycle already has a positive test (no need to keep testing).
 */
export function lhTestingDays(
  history: CycleHistory,
  tags: readonly CycleTag[],
  tests: readonly { date: LocalDate; result: TestResult }[],
): TestingDays | null {
  const { open } = history;
  if (open === null || positiveTestThisCycle(open, tests) !== null) return null;
  const counted = countedCycles(history.closed, tags);
  const lengths = counted.slice(0, FERTILE_CYCLES).map((cycle) => cycle.length);
  if (lengths.length < MIN_CYCLES_FOR_PREDICTION) return null;

  const shift = lutealShift(personalLuteal(counted, tests));
  // Cycle days (day 1 = period start). Never during the period itself.
  const startDay = Math.max(Math.min(...lengths) - LH_TEST_START + shift, open.period.length + 1);
  const lastLikely = Math.max(...lengths) - OVULATION_LATE + shift;
  const endDay = Math.min(Math.max(lastLikely, startDay), startDay + LH_TEST_MAX_DAYS - 1);
  return { start: addDays(open.start, startDay - 1), end: addDays(open.start, endDay - 1) };
}
