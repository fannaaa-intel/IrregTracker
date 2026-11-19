// Cervical discharge ("mucus"), an everyday fertile sign (owner decision, Nov 19, 2026). Pure.
// Egg-white or watery discharge shows up in the days before ovulation, even when cycle lengths
// vary, so a logged sign beats calendar math (docs/HEALTH_RULES.md → "Fertile signs").
import { addDays, diffDays, type LocalDate } from '../../lib/date';
import type { OpenCycle } from '../cycles/logic';
import {
  FERTILE_DAYS_BEFORE_OVULATION,
  MUCUS_FERTILE_AFTER_PEAK,
  MUCUS_OVULATION_AROUND_PEAK,
} from '../flags/thresholds';

export type Mucus = 'dry' | 'sticky' | 'creamy' | 'watery' | 'egg-white';
/** Driest to most fertile-type, the order the picker shows. */
export const MUCUS_TYPES: readonly Mucus[] = ['dry', 'sticky', 'creamy', 'watery', 'egg-white'];

export const mucusLabel: Record<Mucus, string> = {
  dry: 'Dry',
  sticky: 'Sticky',
  creamy: 'Creamy',
  watery: 'Watery',
  'egg-white': 'Egg white',
};

/** One plain line about the chosen type, shown under the picker. */
export const mucusHint: Record<Mucus, string> = {
  dry: 'Little or nothing noticed.',
  sticky: 'Thick or crumbly, like paste.',
  creamy: 'Smooth and white, like lotion.',
  watery: 'Clear and wet. A fertile sign.',
  'egg-white': 'Clear and stretchy, like raw egg white. The strongest fertile sign.',
};

export function isMucus(value: string): value is Mucus {
  return (MUCUS_TYPES as readonly string[]).includes(value);
}

/** Watery and egg-white discharge are the fertile-type signs the estimate uses. */
export function isFertileSign(type: Mucus): boolean {
  return type === 'watery' || type === 'egg-white';
}

export type MucusEntry = { date: LocalDate; type: Mucus };

/** First and last fertile-type day in this cycle after the period ended, or null. */
export function fertileSignsThisCycle(
  open: OpenCycle | null,
  entries: readonly MucusEntry[],
): { first: LocalDate; peak: LocalDate } | null {
  if (open === null) return null;
  const dates = entries
    .filter((e) => isFertileSign(e.type) && diffDays(e.date, open.period.end) > 0)
    .map((e) => e.date)
    .sort();
  if (dates.length === 0) return null;
  return { first: dates[0], peak: dates[dates.length - 1] };
}

/**
 * Ranges around the latest fertile-type day (the "peak" so far; it moves on if she logs more).
 * Ovulation: peak ± 2. Fertile: from 5 days before the earliest likely ovulation (or the first
 * sign, if earlier) to peak + 3. Never before day 1 of this cycle.
 */
export function rangesFromMucus(
  { first, peak }: { first: LocalDate; peak: LocalDate },
  cycleStart: LocalDate,
) {
  const ovulation = {
    start: addDays(peak, -MUCUS_OVULATION_AROUND_PEAK),
    end: addDays(peak, MUCUS_OVULATION_AROUND_PEAK),
  };
  const earliest = addDays(ovulation.start, -FERTILE_DAYS_BEFORE_OVULATION);
  const fertileStart = first < earliest ? first : earliest;
  const clamp = (date: LocalDate) => (date < cycleStart ? cycleStart : date);
  return {
    ovulation: { start: clamp(ovulation.start), end: ovulation.end },
    fertile: { start: clamp(fertileStart), end: addDays(peak, MUCUS_FERTILE_AFTER_PEAK) },
  };
}
