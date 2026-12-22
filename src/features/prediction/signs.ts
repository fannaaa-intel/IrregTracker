// The next period from a body sign logged this cycle (docs/HEALTH_RULES.md → "Next period from a
// body sign"). Pure. Most of the variation in cycle length happens before ovulation; the time from
// ovulation to the next period is steadier, so a positive ovulation test says more about this
// cycle than her past cycle lengths do, above all when they vary a lot.
import { addDays, diffDays, type LocalDate } from '../../lib/date';
import type { ClosedCycle, OpenCycle } from '../cycles/logic';
import { OVULATION_AFTER_POSITIVE, personalLuteal, type Luteal } from '../fertility/luteal';
import { fertileSignsThisCycle, type MucusEntry } from '../fertility/mucus';
import { positiveTestThisCycle, type TestResult } from '../fertility/tests';
import {
  LH_NEXT_PERIOD_WITHIN,
  MUCUS_FERTILE_AFTER_PEAK,
  MUCUS_NEXT_PERIOD_WITHIN,
} from '../flags/thresholds';

export type BodySigns = {
  tests: readonly { date: LocalDate; result: TestResult }[];
  mucus: readonly MucusEntry[];
};

export type SignWindow = {
  source: 'test' | 'mucus';
  /** The positive test, or the last fertile-type discharge day. */
  date: LocalDate;
  luteal: Luteal;
  window: { start: LocalDate; end: LocalDate };
  confidence: 'low' | 'medium' | 'high';
};

const around = (day: LocalDate, spread: number) => ({
  start: addDays(day, -spread),
  end: addDays(day, spread),
});

/**
 * A positive test comes first. Discharge counts only once its peak has passed (no fertile-type
 * day for more than MUCUS_FERTILE_AFTER_PEAK days), because until then the peak can still move.
 */
export function signWindow(
  open: OpenCycle,
  counted: readonly ClosedCycle[],
  { tests, mucus }: BodySigns,
  today: LocalDate,
): SignWindow | null {
  const luteal = personalLuteal(counted, tests);
  const own = luteal.cycles > 0;

  const positive = positiveTestThisCycle(open, tests);
  if (positive !== null) {
    const likely = addDays(positive, OVULATION_AFTER_POSITIVE + luteal.days);
    return {
      source: 'test',
      date: positive,
      luteal,
      window: around(likely, LH_NEXT_PERIOD_WITHIN),
      confidence: own ? 'high' : 'medium',
    };
  }

  const signs = fertileSignsThisCycle(open, mucus);
  if (signs === null || diffDays(today, signs.peak) <= MUCUS_FERTILE_AFTER_PEAK) return null;
  return {
    source: 'mucus',
    date: signs.peak,
    luteal,
    window: around(addDays(signs.peak, luteal.days), MUCUS_NEXT_PERIOD_WITHIN),
    confidence: own ? 'medium' : 'low',
  };
}
