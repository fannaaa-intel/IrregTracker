import { addDays } from '../../lib/date';
import { buildHistory } from '../__fixtures__/histories';
import { countedCycles, deriveCycles, type PeriodDayInput } from './logic';
import { followTags, TAG_FOLLOW_DAYS } from './tag-follow';

const fixture = buildHistory([28, 28, 45, 28, 28]);
const odd = fixture.starts[2]; // the 45-day cycle
const tags = [{ cycleStart: odd, exclude: true }];
const follow = (days: PeriodDayInput[]) => {
  const history = deriveCycles(days);
  const followed = followTags(history, tags);
  return { followed, counted: countedCycles(history.closed, followed).map((c) => c.length) };
};

describe('followTags', () => {
  it('leaves a tag alone while its cycle start is unchanged', () => {
    expect(follow(fixture.days).followed).toEqual([{ ...tags[0], storedAs: odd }]);
  });

  it('keeps the cycle left out when a missed first day is added', () => {
    const earlier = addDays(odd, -1);
    const { followed, counted } = follow([...fixture.days, { date: earlier, flow: 'light' }]);
    expect(followed).toEqual([{ cycleStart: earlier, exclude: true, storedAs: odd }]);
    expect(counted).toEqual([28, 28, 27, 28]);
  });

  it('keeps it when a wrong first day is removed', () => {
    const { followed } = follow(fixture.days.filter((day) => day.date !== odd));
    expect(followed[0].cycleStart).toBe(addDays(odd, 1));
  });

  it('follows up to the limit and no further (boundary)', () => {
    const moved = (by: number) => {
      const history = deriveCycles([{ date: addDays(odd, by), flow: 'medium' }]);
      return followTags(history, tags)[0].cycleStart;
    };
    expect(moved(TAG_FOLLOW_DAYS)).toBe(addDays(odd, TAG_FOLLOW_DAYS));
    expect(moved(TAG_FOLLOW_DAYS + 1)).toBe(odd);
  });

  it('never lands on a cycle that has its own tag', () => {
    const start = addDays(odd, 1);
    const history = deriveCycles([{ date: start, flow: 'medium' }]);
    const both = followTags(history, [...tags, { cycleStart: start, exclude: false }]);
    expect(both.map((tag) => tag.cycleStart)).toEqual([odd, start]);
  });
});
