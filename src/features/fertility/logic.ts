// Possible fertile days and likely ovulation days (owner decisions, Nov 18 and 19, 2026).
// Pure: plain data in, plain data out. Always ranges, never a single day. Not contraception.
// Method, limits and sources: docs/HEALTH_RULES.md → "Fertile days and ovulation", "Fertile signs".
// Most reliable first: a positive LH test this cycle, then fertile-type discharge this cycle,
// then calendar math from her own cycles (moved by her own luteal phase once it's known).
import { addDays, type LocalDate } from '../../lib/date';
import { median } from '../../lib/stats';
import { countedCycles, type CycleHistory, type CycleTag } from '../cycles/logic';
import {
  FERTILE_CYCLES,
  FERTILE_FROM_LONGEST,
  FERTILE_FROM_SHORTEST,
  MIN_CYCLES_FOR_PREDICTION,
  OVULATION_EARLY,
  OVULATION_LATE,
  VARIATION_FLAG,
} from '../flags/thresholds';
import type { Prediction } from '../prediction/logic';
import { lutealShift, personalLuteal, type Luteal } from './luteal';
import { fertileSignsThisCycle, rangesFromMucus, type MucusEntry } from './mucus';
import { positiveTestThisCycle, rangesFromTest, type TestResult } from './tests';

export type DayRange = { start: LocalDate; end: LocalDate };

export type FertileEstimate = {
  /** Days with a higher chance of pregnancy, both inclusive. */
  fertile: DayRange;
  /** Ovulation happens on one of these days. */
  ovulation: DayRange;
  cyclesUsed: number;
  /** Calendar math from fewer than FERTILE_CYCLES cycles: say "rough estimate". */
  rough: boolean;
  /**
   * 'test' = her positive ovulation test this cycle; 'mucus' = fertile-type discharge she logged
   * this cycle; 'cycles' = calendar math from past cycles.
   */
  source: 'cycles' | 'test' | 'mucus';
  /** The positive test day, when source is 'test'. */
  testDate?: LocalDate;
  /** The latest fertile-type discharge day, when source is 'mucus'. */
  signDate?: LocalDate;
  /** Her own luteal phase, when calendar math used it (cycles > 0). */
  luteal?: Luteal;
};

/**
 * Why there is (or isn't) an estimate:
 * - shown: a body sign this cycle, or cycles regular enough for calendar math
 * - learning: fewer than 3 counted cycles
 * - late: this cycle has gone past the usual range, so it no longer matches her history
 * - irregular: recent cycles vary by VARIATION_FLAG+ days. Calendar math would then cover most
 *   of the cycle, and guidance says it isn't suitable for irregular cycles, so none is shown.
 * - medicine: she said she uses hormonal birth control or a medicine that changes her cycle
 *   (Settings). Ovulation is then usually stopped or shifted, so nothing is estimated, not even
 *   from body signs. Set by cycles/overview.ts, never by fertileStatus().
 */
export type FertileStatus =
  | { state: 'shown'; estimate: FertileEstimate }
  | { state: 'learning' }
  | { state: 'late' }
  | { state: 'irregular'; variation: number }
  | { state: 'medicine' };

export function fertileStatus(
  history: CycleHistory,
  tags: readonly CycleTag[],
  prediction: Prediction,
  tests: readonly { date: LocalDate; result: TestResult }[] = [],
  mucus: readonly MucusEntry[] = [],
): FertileStatus {
  const open = history.open;
  const counted = countedCycles(history.closed, tags);
  const lengths = counted.slice(0, FERTILE_CYCLES).map((cycle) => cycle.length);
  const fromSign = (
    ranges: { fertile: DayRange; ovulation: DayRange },
    extra: Pick<FertileEstimate, 'source' | 'testDate' | 'signDate'>,
  ): FertileStatus => ({
    state: 'shown',
    estimate: { ...ranges, cyclesUsed: lengths.length, rough: false, ...extra },
  });

  // Body signs this cycle beat calendar math, even for irregular, late or new users.
  const positive = positiveTestThisCycle(open, tests);
  if (open !== null && positive !== null) {
    return fromSign(rangesFromTest(positive, open.start), { source: 'test', testDate: positive });
  }
  const signs = fertileSignsThisCycle(open, mucus);
  if (open !== null && signs !== null) {
    return fromSign(rangesFromMucus(signs, open.start), { source: 'mucus', signDate: signs.peak });
  }

  if (
    open === null ||
    prediction.state !== 'window' ||
    lengths.length < MIN_CYCLES_FOR_PREDICTION
  ) {
    return { state: 'learning' };
  }
  const shortest = Math.min(...lengths);
  const longest = Math.max(...lengths);
  if (longest - shortest >= VARIATION_FLAG) {
    return { state: 'irregular', variation: longest - shortest };
  }
  if (prediction.daysLate > 0) return { state: 'late' };

  const typical = Math.round(median(lengths));
  const luteal = personalLuteal(counted, tests);
  const shift = lutealShift(luteal);
  // Cycle day 1 is the period start; very short cycles clamp to day 1.
  const onCycleDay = (day: number) => addDays(open.start, Math.max(day + shift, 1) - 1);
  return {
    state: 'shown',
    estimate: {
      fertile: {
        start: onCycleDay(shortest - FERTILE_FROM_SHORTEST),
        end: onCycleDay(longest - FERTILE_FROM_LONGEST),
      },
      ovulation: {
        start: onCycleDay(typical - OVULATION_EARLY),
        end: onCycleDay(typical - OVULATION_LATE),
      },
      cyclesUsed: lengths.length,
      rough: lengths.length < FERTILE_CYCLES,
      source: 'cycles',
      ...(luteal.cycles > 0 ? { luteal } : {}),
    },
  };
}

/** The estimate when one can honestly be shown, otherwise null. */
export function estimateFertileDays(
  history: CycleHistory,
  tags: readonly CycleTag[],
  prediction: Prediction,
): FertileEstimate | null {
  const status = fertileStatus(history, tags, prediction);
  return status.state === 'shown' ? status.estimate : null;
}

/** Whether `date` falls inside `range` (both ends inclusive). LocalDate strings sort by date. */
export function inRange(date: LocalDate, range: DayRange | null): boolean {
  return range !== null && date >= range.start && date <= range.end;
}
