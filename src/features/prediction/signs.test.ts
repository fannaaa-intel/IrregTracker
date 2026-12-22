import { addDays, diffDays } from '../../lib/date';
import { irregular, onlyTwoCycles, regular, type HistoryFixture } from '../__fixtures__/histories';
import { deriveCycles } from '../cycles/logic';
import { buildOverview } from '../cycles/overview';
import { predictNextPeriod } from './logic';
import type { BodySigns } from './signs';

const positive = (date: string) => ({ date, result: 'positive' as const });
const eggWhite = (date: string) => ({ date, type: 'egg-white' as const });

function predict(fixture: HistoryFixture, signs: Partial<BodySigns>, today: string) {
  const prediction = predictNextPeriod(deriveCycles(fixture.days), [], today, {
    tests: [],
    mucus: [],
    ...signs,
  });
  if (prediction.state !== 'window') throw new Error('expected a window');
  return prediction;
}

/** Positive tests `luteal` + 1 days before the next period, in the last `count` closed cycles. */
const pastPositives = (fixture: HistoryFixture, luteal: number, count: number) =>
  fixture.starts.slice(-count).map((next) => positive(addDays(next, -luteal - 1)));

describe('next period from a positive ovulation test', () => {
  const day = (n: number) => addDays(irregular.lastStart, n - 1);

  it('counts 14 days from ovulation (the day after the test), give or take 3', () => {
    const p = predict(irregular, { tests: [positive(day(22))] }, day(22));
    expect(p.sign).toMatchObject({ source: 'test', date: day(22) });
    expect(p.window).toEqual({ start: day(34), end: day(40) });
    expect(p.confidence).toBe('medium');
  });

  it('uses her own luteal phase once 2 past cycles had a positive test, with high confidence', () => {
    const own = (count: number) =>
      predict(
        irregular,
        { tests: [...pastPositives(irregular, 11, count), positive(day(22))] },
        day(22),
      );
    expect(own(1).sign?.luteal.cycles).toBe(0);
    expect(own(2).window).toEqual({ start: day(31), end: day(37) });
    expect(own(2).confidence).toBe('high');
  });

  it('keeps "usual" from past cycles, so the ring wording stays true', () => {
    const p = predict(irregular, { tests: [positive(day(30))] }, day(30));
    expect(p.usual).toEqual(predict(irregular, {}, day(30)).usual);
    expect(p.expected).not.toEqual(p.usual);
  });

  it('is late only after its own window ends (boundary)', () => {
    const signs = { tests: [positive(day(30))] };
    const { end } = predict(irregular, signs, day(30)).expected;
    // Past the usual range, but ovulation came late, so the period is not late yet.
    expect(diffDays(end, predict(irregular, {}, day(30)).usual.end)).toBeGreaterThan(0);
    expect(predict(irregular, signs, end).daysLate).toBe(0);
    const late = predict(irregular, signs, addDays(end, 1));
    expect(late).toMatchObject({ daysLate: 1, confidence: 'low' });
    expect(late.window.start).toBe(addDays(end, 1));
  });

  it('ignores negative tests and tests from an earlier cycle', () => {
    const tests = [
      { date: day(20), result: 'negative' as const },
      positive(addDays(irregular.lastStart, -14)),
    ];
    expect(predict(irregular, { tests }, day(22)).sign).toBeNull();
  });

  it('still needs 3 complete cycles', () => {
    const history = deriveCycles(onlyTwoCycles.days);
    const date = addDays(onlyTwoCycles.lastStart, 15);
    expect(predictNextPeriod(history, [], date, { tests: [positive(date)], mucus: [] }).state).toBe(
      'learning',
    );
  });

  it('is left out with birth control or cycle-changing medicine', () => {
    const rows = { days: irregular.days, tags: [], confirmed: [], tests: [positive(day(22))] };
    const on = buildOverview({ ...rows, medicine: true }, day(22)).prediction;
    const off = buildOverview(rows, day(22)).prediction;
    expect(on).toMatchObject({ sign: null });
    expect(off).toMatchObject({ sign: { source: 'test' } });
  });
});

describe('next period from fertile-type discharge', () => {
  const day = (fixture: HistoryFixture, n: number) => addDays(fixture.lastStart, n - 1);

  it('waits until 3 days after the last fertile-type day have passed (boundary)', () => {
    // Her own luteal phase makes the sign as sure as an irregular history.
    const tests = pastPositives(irregular, 13, 2);
    const mucus = [eggWhite(day(irregular, 20)), eggWhite(day(irregular, 21))];
    expect(predict(irregular, { tests, mucus }, day(irregular, 24)).sign).toBeNull();
    const p = predict(irregular, { tests, mucus }, day(irregular, 25));
    expect(p.sign).toMatchObject({ source: 'mucus', date: day(irregular, 21) });
    expect(p.window).toEqual({ start: day(irregular, 30), end: day(irregular, 38) });
    expect(p.confidence).toBe('medium');
  });

  it('never replaces a surer window from regular cycles', () => {
    const p = predict(regular, { mucus: [eggWhite(day(regular, 9))] }, day(regular, 15));
    expect(p.sign).toBeNull();
    expect(p.confidence).toBe('high');
  });
});
