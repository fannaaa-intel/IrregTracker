// Looking further than the next period, and looking back at how the windows did. Pure.
import { addDays, diffDays, type LocalDate } from '../../lib/date';
import { countedCycles, type CycleHistory, type CycleTag } from '../cycles/logic';
import { MIN_CYCLES_FOR_PREDICTION } from '../flags/thresholds';
import type { Prediction } from './logic';
import { holds, lengthWindow } from './window';

export type DateRange = { start: LocalDate; end: LocalDate };

/** Periods shown after the next one (the calendar pages 2 months ahead). Product decision. */
export const LATER_PERIODS = 2;
/** A later window wider than this many days says too little to be useful. Product decision. */
export const LATER_MAX_DAYS = 14;

/**
 * Likely windows for the periods after the next one. Each cycle ahead adds its own uncertainty
 * (spreads add up as squares), so they widen, and stop once wider than LATER_MAX_DAYS. None while
 * learning, or while late: everything after depends on when this period starts.
 */
export function laterWindows(
  history: CycleHistory,
  tags: readonly CycleTag[],
  prediction: Prediction,
): DateRange[] {
  if (prediction.state !== 'window' || prediction.daysLate > 0) return [];
  const { center, spread } = lengthWindow(countedCycles(history.closed, tags).map((c) => c.length));
  const { start, end } = prediction.expected;
  const firstSpread = diffDays(end, start) / 2;
  const middle = addDays(start, Math.round(firstSpread));

  const windows: DateRange[] = [];
  for (let ahead = 1; ahead <= LATER_PERIODS; ahead++) {
    const wide = Math.ceil(Math.sqrt(firstSpread ** 2 + ahead * spread ** 2));
    if (wide * 2 + 1 > LATER_MAX_DAYS) break;
    const day = addDays(middle, ahead * center);
    windows.push({ start: addDays(day, -wide), end: addDays(day, wide) });
  }
  return windows;
}

/** The look back covers up to this many recent periods, and needs a few to mean anything. */
export const RECORD_CYCLES = 6;
export const RECORD_MIN_CYCLES = 3;

export type PredictionRecord = { inside: number; checked: number };

/**
 * For each recent counted cycle: would the window made from only the cycles before it have held
 * the day the next period started? Null with fewer than RECORD_MIN_CYCLES to check.
 */
export function predictionRecord(
  history: CycleHistory,
  tags: readonly CycleTag[],
): PredictionRecord | null {
  const lengths = countedCycles(history.closed, tags).map((cycle) => cycle.length);
  const checked = Math.min(lengths.length - MIN_CYCLES_FOR_PREDICTION, RECORD_CYCLES);
  if (checked < RECORD_MIN_CYCLES) return null;
  const inside = lengths
    .slice(0, checked)
    .filter((length, i) => holds(lengthWindow(lengths.slice(i + 1)), length)).length;
  return { inside, checked };
}
