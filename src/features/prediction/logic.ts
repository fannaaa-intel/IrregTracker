// Next-period window + confidence (PLAN.md §6). Pure: pass `today` in.
// Always a window, never a single date (CLAUDE.md §2.1).
import { addDays, diffDays, type LocalDate } from '../../lib/date';
import { stdev } from '../../lib/stats';
import { countedCycles, type CycleHistory, type CycleTag } from '../cycles/logic';
import { MIN_CYCLES_FOR_PREDICTION } from '../flags/thresholds';
import { signWindow, type BodySigns, type SignWindow } from './signs';
import { lengthWindow, MAX_CYCLES } from './window';

// Product rules from PLAN.md §6.
const HIGH = { minCycles: 6, maxStdev: 3 };
const MEDIUM = { minCycles: 4, maxStdev: 7 };

export type Confidence = 'low' | 'medium' | 'high';
const RANK: Record<Confidence, number> = { low: 0, medium: 1, high: 2 };

export type Prediction =
  | {
      state: 'learning';
      cyclesCounted: number;
      /** How many more complete cycles until a window can be shown. */
      cyclesNeeded: number;
    }
  | {
      state: 'window';
      /**
       * The window to show: "likely between start and end", both inclusive. Once she is past the
       * expected range with no new period logged, it moves forward to start today (like Clue and
       * Fitbit do), so it never points at days that have already gone by.
       */
      window: { start: LocalDate; end: LocalDate };
      /** This cycle's window before any "late" move: from a body sign, else the same as `usual`. */
      expected: { start: LocalDate; end: LocalDate };
      /** The window from her past cycle lengths alone ("of usually 26–30"). */
      usual: { start: LocalDate; end: LocalDate };
      /** The body sign this cycle that `expected` comes from, or null for past cycles. */
      sign: SignWindow | null;
      confidence: Confidence;
      cyclesCounted: number;
      /** Days past the expected window's end with no new period logged; 0 when not late. */
      daysLate: number;
    };

function confidenceFor(lengths: readonly number[]): Confidence {
  const n = lengths.length;
  const spread = stdev(lengths);
  if (n >= HIGH.minCycles && spread <= HIGH.maxStdev) return 'high';
  if (n >= MEDIUM.minCycles && spread <= MEDIUM.maxStdev) return 'medium';
  return 'low';
}

/**
 * A positive test this cycle always decides the window. Discharge is a softer sign, so it only
 * does when it's at least as sure as her past cycles.
 */
function signDecides(sign: SignWindow | null, fromCycles: Confidence): sign is SignWindow {
  if (sign === null) return false;
  return sign.source === 'test' || RANK[sign.confidence] >= RANK[fromCycles];
}

const NO_SIGNS: BodySigns = { tests: [], mucus: [] };

export function predictNextPeriod(
  history: CycleHistory,
  tags: readonly CycleTag[],
  today: LocalDate,
  signs: BodySigns = NO_SIGNS,
): Prediction {
  const counted = countedCycles(history.closed, tags);
  const lengths = counted.slice(0, MAX_CYCLES).map((cycle) => cycle.length);

  if (lengths.length < MIN_CYCLES_FOR_PREDICTION || history.open === null) {
    return {
      state: 'learning',
      cyclesCounted: lengths.length,
      cyclesNeeded: Math.max(MIN_CYCLES_FOR_PREDICTION - lengths.length, 0),
    };
  }

  const { center, spread } = lengthWindow(lengths);
  const lastStart = history.open.start;
  const usual = {
    start: addDays(lastStart, center - spread),
    end: addDays(lastStart, center + spread),
  };
  const fromCycles = confidenceFor(lengths);
  const found = signWindow(history.open, counted, signs, today);
  const sign = signDecides(found, fromCycles) ? found : null;
  const expected = sign?.window ?? usual;
  const daysLate = Math.max(diffDays(today, expected.end), 0);
  const base = {
    state: 'window' as const,
    expected,
    usual,
    sign,
    cyclesCounted: lengths.length,
    daysLate,
  };
  if (daysLate === 0) {
    return { ...base, window: expected, confidence: sign?.confidence ?? fromCycles };
  }

  // Late: keep the same width, starting today. What the window was based on no longer explains
  // this cycle, so confidence drops to low until the next period is logged.
  const width = diffDays(expected.end, expected.start);
  return { ...base, window: { start: today, end: addDays(today, width) }, confidence: 'low' };
}
