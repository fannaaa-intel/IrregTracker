import { addDays } from '../../lib/date';
import { latestCycleOf, regular, veryIrregular } from '../__fixtures__/histories';
import { deriveCycles } from '../cycles/logic';
import {
  periodEndId,
  periodEndQuestion,
  periodEndReminder,
  pickCheckIn,
  unusualCycleId,
  unusualCycleQuestion,
} from './logic';

// `regular` has 5-day periods, so the current one ends on lastStart + 4.
const history = deriveCycles(regular.days);
const lastDay = addDays(regular.lastStart, 4);

describe('periodEndQuestion', () => {
  const ask = (daysAfterLastDay: number, dismissed: string[] = []) =>
    periodEndQuestion(history.open, addDays(lastDay, daysAfterLastDay), dismissed);

  it('does not ask on the last logged day itself', () => {
    expect(ask(0)).toBeNull();
  });

  it('asks 1 and 2 days after the last logged day (logging today still joins the period)', () => {
    expect(ask(1)).toEqual({ id: periodEndId(regular.lastStart), lastDay });
    expect(ask(2)).toEqual({ id: periodEndId(regular.lastStart), lastDay });
  });

  it('stops asking at 3 days, when logging today would start a new period', () => {
    expect(ask(3)).toBeNull();
  });

  it('does not ask again once she said it ended', () => {
    expect(ask(1, [periodEndId(regular.lastStart)])).toBeNull();
  });

  it('does not ask with nothing logged', () => {
    expect(periodEndQuestion(null, lastDay, [])).toBeNull();
  });
});

describe('periodEndReminder', () => {
  const at = (daysAfterLastDay: number, dismissed: string[] = []) =>
    periodEndReminder(history.open, addDays(lastDay, daysAfterLastDay), dismissed);

  it('is pending from the last logged day until 2 days after it, not 3', () => {
    expect(at(0)).toEqual({ lastDay });
    expect(at(2)).toEqual({ lastDay });
    expect(at(3)).toBeNull();
  });

  it('stops once she said it ended', () => {
    expect(at(0, [periodEndId(regular.lastStart)])).toBeNull();
  });
});

describe('unusualCycleQuestion', () => {
  const ask = (length: number, dismissed: string[] = [], tagged = false) => {
    const fixture = latestCycleOf(length);
    const tags = tagged ? [{ cycleStart: fixture.starts[5], exclude: true }] : [];
    return unusualCycleQuestion(deriveCycles(fixture.days), tags, dismissed);
  };

  it('asks about a cycle 8 days longer than usual (36 vs 28), but not 7 (35)', () => {
    expect(ask(36)).toEqual({
      id: unusualCycleId(latestCycleOf(36).starts[5]),
      cycleStart: latestCycleOf(36).starts[5],
      length: 36,
      usual: 28,
      direction: 'longer',
    });
    expect(ask(35)).toBeNull();
  });

  it('asks about a cycle 8 days shorter than usual (20 vs 28), but not 7 (21)', () => {
    expect(ask(20)?.direction).toBe('shorter');
    expect(ask(21)).toBeNull();
  });

  it('does not ask once the cycle is tagged or answered', () => {
    expect(ask(40, [], true)).toBeNull();
    expect(ask(40, [unusualCycleId(latestCycleOf(40).starts[5])])).toBeNull();
  });

  it('needs 3 other counted cycles to know what usual is', () => {
    // veryIrregular: 24, 45, 31, 52, 28, then 39. Usual of the five before = 31, so 39 is +8.
    expect(unusualCycleQuestion(deriveCycles(veryIrregular.days), [], [])?.usual).toBe(31);
    // Leave only two others counted: no question.
    const tags = veryIrregular.starts
      .slice(0, 3)
      .map((cycleStart) => ({ cycleStart, exclude: true }));
    expect(unusualCycleQuestion(deriveCycles(veryIrregular.days), tags, [])).toBeNull();
  });

  it('does not ask for a regular history', () => {
    expect(unusualCycleQuestion(history, [], [])).toBeNull();
  });
});

describe('pickCheckIn', () => {
  it('asks about the period end first, then the unusual cycle', () => {
    const fixture = latestCycleOf(40);
    const h = deriveCycles(fixture.days);
    const end = addDays(fixture.lastStart, 4);
    expect(pickCheckIn(h, [], addDays(end, 1), [])?.kind).toBe('period-end');
    expect(pickCheckIn(h, [], addDays(end, 5), [])?.kind).toBe('unusual-cycle');
    expect(pickCheckIn(history, [], addDays(lastDay, 5), [])).toBeNull();
  });
});
