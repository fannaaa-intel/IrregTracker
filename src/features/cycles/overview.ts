// Everything Home, History, the calendar and reminders need, derived fresh (cycles are never
// stored, CLAUDE.md §4.3). Pure: rows in, plain data out; `today` is passed in.
import type { StoredCycleTag } from '../../db/repositories/cycle-tag-repo';
import type { LocalDate } from '../../lib/date';
import { fertileStatus, type FertileEstimate, type FertileStatus } from '../fertility/logic';
import type { MucusEntry } from '../fertility/mucus';
import { lhTestingDays, type TestingDays } from '../fertility/testing';
import type { TestResult } from '../fertility/tests';
import { predictNextPeriod, type Prediction } from '../prediction/logic';
import {
  laterWindows,
  predictionRecord,
  type DateRange,
  type PredictionRecord,
} from '../prediction/outlook';
import {
  countedCycles,
  cycleDay,
  deriveCycles,
  type CycleHistory,
  type PeriodDayInput,
} from './logic';
import { summarizeCycles, type CycleSummary } from './summary';
import { followTags, type Followed } from './tag-follow';

export type CycleOverview = {
  history: CycleHistory;
  /** Matched to today's cycle starts, even after a first day was corrected (tag-follow.ts). */
  tags: Followed<StoredCycleTag>[];
  prediction: Prediction;
  /** Likely windows for the periods after the next one; often empty for irregular cycles. */
  later: DateRange[];
  /** How often the windows held her recent periods, or null with too few to check. */
  record: PredictionRecord | null;
  /** "Day X of cycle", or null with nothing logged. */
  day: number | null;
  summary: CycleSummary | null;
  /** Possible fertile and ovulation days for this cycle; null without an honest basis. */
  fertile: FertileEstimate | null;
  /** Why there is (or isn't) a fertile estimate, for the words on Home. */
  fertileStatus: FertileStatus;
  /** Days to use ovulation (LH) tests this cycle, or null (fertility/testing.ts). */
  lhTesting: TestingDays | null;
};

export type OverviewRows = {
  days: readonly PeriodDayInput[];
  tags: StoredCycleTag[];
  confirmed: readonly LocalDate[];
  /** Ovulation (LH) test results; optional, most people never log any. */
  tests?: readonly { date: LocalDate; result: TestResult }[];
  /** Cervical discharge; optional, like tests. */
  mucus?: readonly MucusEntry[];
  /**
   * She uses hormonal birth control or a medicine that changes her cycle (Settings). Fertile
   * days, ovulation, test days and phases are then left out; the period window stays, from past
   * cycles only (tests and discharge don't mean the same thing then).
   */
  medicine?: boolean;
};

export function buildOverview(
  { days, tags: storedTags, confirmed, tests = [], mucus = [], medicine = false }: OverviewRows,
  today: LocalDate,
): CycleOverview {
  const history = deriveCycles(days, { confirmedShortCycles: confirmed });
  const tags = followTags(history, storedTags);
  const prediction = predictNextPeriod(
    history,
    tags,
    today,
    medicine ? undefined : { tests, mucus },
  );
  const fertility: FertileStatus = medicine
    ? { state: 'medicine' }
    : fertileStatus(history, tags, prediction, tests, mucus);
  return {
    history,
    tags,
    prediction,
    later: laterWindows(history, tags, prediction),
    record: predictionRecord(history, tags),
    day: cycleDay(history.open, today),
    summary: summarizeCycles(countedCycles(history.closed, tags)),
    fertile: fertility.state === 'shown' ? fertility.estimate : null,
    fertileStatus: fertility,
    lhTesting: medicine ? null : lhTestingDays(history, tags, tests),
  };
}
