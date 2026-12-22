import { addDays, diffDays } from '../../lib/date';
import {
  buildHistory,
  irregular,
  onlyTwoCycles,
  regular,
  steadyCycles,
  veryIrregular,
  type HistoryFixture,
} from '../__fixtures__/histories';
import { deriveCycles } from '../cycles/logic';
import { predictNextPeriod } from './logic';
import { LATER_MAX_DAYS, laterWindows, predictionRecord } from './outlook';

function later(fixture: HistoryFixture, today = fixture.lastStart) {
  const history = deriveCycles(fixture.days);
  return laterWindows(history, [], predictNextPeriod(history, [], today));
}
const days = ({ start, end }: { start: string; end: string }) => diffDays(end, start) + 1;

describe('laterWindows', () => {
  it('gives the 2 periods after the next one, one cycle apart and wider each time', () => {
    const windows = later(regular);
    // Next: 28 ± 2. Then 56 ± ceil(2.83) and 84 ± ceil(3.46).
    expect(windows).toEqual([
      { start: addDays(regular.lastStart, 53), end: addDays(regular.lastStart, 59) },
      { start: addDays(regular.lastStart, 80), end: addDays(regular.lastStart, 88) },
    ]);
  });

  it('stops once a window is too wide to help', () => {
    expect(later(veryIrregular)).toEqual([]);
    for (const range of later(irregular)) expect(days(range)).toBeLessThanOrEqual(LATER_MAX_DAYS);
  });

  it('gives none while late or still learning', () => {
    expect(later(regular, addDays(regular.lastStart, 30))).toHaveLength(2);
    expect(later(regular, addDays(regular.lastStart, 31))).toEqual([]);
    expect(later(onlyTwoCycles)).toEqual([]);
  });
});

describe('predictionRecord', () => {
  const record = (fixture: HistoryFixture) => predictionRecord(deriveCycles(fixture.days), []);

  it('needs 3 past periods to check, each with 3 cycles before it (boundary)', () => {
    expect(record(steadyCycles(5))).toBeNull();
    expect(record(steadyCycles(6))).toEqual({ inside: 3, checked: 3 });
  });

  it('checks at most the last 6', () => {
    expect(record(steadyCycles(12))).toEqual({ inside: 6, checked: 6 });
  });

  it('counts a miss, using only what was known before each cycle', () => {
    expect(record(buildHistory([28, 28, 28, 28, 45, 28]))).toEqual({ inside: 2, checked: 3 });
  });

  it('leaves out excluded cycles', () => {
    const fixture = buildHistory([28, 28, 28, 28, 45, 28, 28]);
    const tags = [{ cycleStart: fixture.starts[4], exclude: true }];
    expect(predictionRecord(deriveCycles(fixture.days), tags)).toEqual({ inside: 3, checked: 3 });
  });
});
