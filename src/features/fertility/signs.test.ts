import { addDays, diffDays, type LocalDate } from '../../lib/date';
import { irregular, onlyTwoCycles, regular, type HistoryFixture } from '../__fixtures__/histories';
import { countedCycles, deriveCycles } from '../cycles/logic';
import { predictNextPeriod } from '../prediction/logic';
import { fertileStatus, type FertileEstimate } from './logic';
import { personalLuteal, TYPICAL } from './luteal';
import { fertileSignsThisCycle, rangesFromMucus, type MucusEntry } from './mucus';
import { lhTestingDays } from './testing';
import type { TestResult } from './tests';

type Test = { date: LocalDate; result: TestResult };

/** A range as cycle days of the current cycle (day 1 = its period start). */
const cycleDays = (fixture: HistoryFixture, range: { start: LocalDate; end: LocalDate }) => [
  diffDays(range.start, fixture.lastStart) + 1,
  diffDays(range.end, fixture.lastStart) + 1,
];

function status(fixture: HistoryFixture, tests: Test[] = [], mucus: MucusEntry[] = []) {
  const history = deriveCycles(fixture.days);
  const prediction = predictNextPeriod(history, [], fixture.lastStart);
  return fertileStatus(history, [], prediction, tests, mucus);
}

function shown(fixture: HistoryFixture, tests: Test[] = [], mucus: MucusEntry[] = []) {
  const s = status(fixture, tests, mucus);
  if (s.state !== 'shown') throw new Error(`expected an estimate, got ${s.state}`);
  return s.estimate;
}

/** A positive test `before` days before the next period of closed cycle `i` (oldest first). */
const positiveBefore = (fixture: HistoryFixture, i: number, before: number): Test => ({
  date: addDays(fixture.starts[i + 1], -before),
  result: 'positive',
});

// `regular` closed cycles, oldest first: 28 29 28 27 28 29 28; 5-day periods.

describe('personalLuteal', () => {
  const luteal = (tests: Test[]) =>
    personalLuteal(countedCycles(deriveCycles(regular.days).closed, []), tests);

  it('uses the typical 14 days until 2 cycles had a positive test', () => {
    expect(luteal([])).toEqual(TYPICAL);
    expect(luteal([positiveBefore(regular, 5, 13)])).toEqual(TYPICAL);
  });

  it('learns her own luteal phase: next period − (positive test + 1 day)', () => {
    expect(luteal([positiveBefore(regular, 5, 13), positiveBefore(regular, 6, 13)])).toEqual({
      days: 12,
      cycles: 2,
    });
  });

  it('ignores implausible values: keeps 7 and 19 days, drops 6 and 20', () => {
    const pair = (before: number) => [
      positiveBefore(regular, 5, before),
      positiveBefore(regular, 6, before),
    ];
    expect(luteal(pair(8)).days).toBe(7);
    expect(luteal(pair(20)).days).toBe(19);
    expect(luteal(pair(7))).toEqual(TYPICAL);
    expect(luteal(pair(21))).toEqual(TYPICAL);
  });

  it('ignores negative tests and tests during the period', () => {
    const negatives = [5, 6].map((i) => ({
      ...positiveBefore(regular, i, 13),
      result: 'negative' as const,
    }));
    expect(luteal(negatives)).toEqual(TYPICAL);
    const onPeriod = [5, 6].map((i) => ({
      date: addDays(regular.starts[i], 2),
      result: 'positive' as const,
    }));
    expect(luteal(onPeriod)).toEqual(TYPICAL);
  });
});

describe('calendar estimate with her own luteal phase', () => {
  it('moves fertile and ovulation days later for a 12-day luteal phase', () => {
    // Typical (14 days): fertile 9–18, ovulation 12–16. Her 12 days moves both 2 days later.
    const estimate = shown(regular, [
      positiveBefore(regular, 5, 13),
      positiveBefore(regular, 6, 13),
    ]);
    expect(cycleDays(regular, estimate.fertile)).toEqual([11, 20]);
    expect(cycleDays(regular, estimate.ovulation)).toEqual([14, 18]);
    expect(estimate.luteal).toEqual({ days: 12, cycles: 2 });
    expect(estimate.source).toBe('cycles');
  });

  it('leaves the typical estimate alone without enough tests', () => {
    const estimate = shown(regular);
    expect(cycleDays(regular, estimate.ovulation)).toEqual([12, 16]);
    expect(estimate.luteal).toBeUndefined();
  });
});

describe('discharge (fertile signs)', () => {
  const on = (offset: number, type: MucusEntry['type']): MucusEntry => ({
    date: addDays(regular.lastStart, offset),
    type,
  });
  const open = deriveCycles(regular.days).open;

  it('uses only watery and egg-white days after the period ended', () => {
    expect(
      fertileSignsThisCycle(open, [on(2, 'egg-white'), on(8, 'creamy'), on(9, 'dry')]),
    ).toBeNull();
    expect(
      fertileSignsThisCycle(open, [on(9, 'watery'), on(12, 'egg-white'), on(13, 'sticky')]),
    ).toEqual({
      first: addDays(regular.lastStart, 9),
      peak: addDays(regular.lastStart, 12),
    });
  });

  it('puts ovulation within 2 days of the peak, and fertile days until peak + 3', () => {
    const peak = addDays(regular.lastStart, 13); // cycle day 14
    const r = rangesFromMucus({ first: peak, peak }, regular.lastStart);
    expect(cycleDays(regular, r.ovulation)).toEqual([12, 16]);
    expect(cycleDays(regular, r.fertile)).toEqual([7, 17]); // 5 days before day 12, to day 17
  });

  it('starts fertile days at the first sign when that is earlier, never before day 1', () => {
    const first = addDays(regular.lastStart, 5);
    const peak = addDays(regular.lastStart, 14);
    expect(cycleDays(regular, rangesFromMucus({ first, peak }, regular.lastStart).fertile)[0]).toBe(
      6,
    );
    const early = addDays(regular.lastStart, 5);
    expect(
      cycleDays(
        regular,
        rangesFromMucus({ first: early, peak: early }, regular.lastStart).ovulation,
      )[0],
    ).toBe(4);
    expect(
      cycleDays(
        regular,
        rangesFromMucus({ first: early, peak: early }, regular.lastStart).fertile,
      )[0],
    ).toBe(1);
  });

  it('shows an estimate for irregular cycles and while still learning', () => {
    const sign = (f: HistoryFixture): MucusEntry => ({
      date: addDays(f.lastStart, 14),
      type: 'egg-white',
    });
    expect(status(irregular).state).toBe('irregular');
    expect(shown(irregular, [], [sign(irregular)])).toMatchObject<Partial<FertileEstimate>>({
      source: 'mucus',
      signDate: addDays(irregular.lastStart, 14),
    });
    expect(status(onlyTwoCycles).state).toBe('learning');
    expect(shown(onlyTwoCycles, [], [sign(onlyTwoCycles)]).source).toBe('mucus');
  });

  it('a positive test this cycle still comes first', () => {
    const test: Test = { date: addDays(regular.lastStart, 13), result: 'positive' };
    expect(shown(regular, [test], [on(10, 'egg-white')]).source).toBe('test');
  });
});

describe('lhTestingDays', () => {
  const days = (fixture: HistoryFixture, tests: Test[] = []) => {
    const range = lhTestingDays(deriveCycles(fixture.days), [], tests);
    return range === null ? null : cycleDays(fixture, range);
  };

  it('starts on shortest − 17 and runs to the longest cycle’s latest likely ovulation', () => {
    // regular, last 6: shortest 27 → day 10; longest 29 → 29 − 12 = day 17.
    expect(days(regular)).toEqual([10, 17]);
  });

  it('moves with her own luteal phase', () => {
    expect(days(regular, [positiveBefore(regular, 5, 13), positiveBefore(regular, 6, 13)])).toEqual(
      [12, 19],
    );
  });

  it('covers irregular cycles, capped at 14 days', () => {
    // irregular, last 6: 34 29 36 33 40 32 → start 29 − 17 = 12, end 40 − 12 = 28 → capped at 25.
    expect(days(irregular)).toEqual([12, 25]);
  });

  it('stops once this cycle has a positive test, and needs 3 cycles', () => {
    expect(
      days(regular, [{ date: addDays(regular.lastStart, 12), result: 'positive' }]),
    ).toBeNull();
    expect(days(onlyTwoCycles)).toBeNull();
  });
});
