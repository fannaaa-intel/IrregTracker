import { addDays } from '../../lib/date';
import { irregular, onlyTwoCycles, regular } from '../__fixtures__/histories';
import { buildOverview } from './overview';

// Settings → "Are you using hormonal birth control or a medicine that changes your cycle?"
describe('buildOverview with birth control or cycle-changing medicine', () => {
  const today = addDays(regular.lastStart, 12); // a likely-ovulation day for `regular`
  const rows = { days: regular.days, tags: [], confirmed: [] };

  it('normally shows fertile days and ovulation-test days for regular cycles', () => {
    const o = buildOverview(rows, today);
    expect(o.fertileStatus.state).toBe('shown');
    expect(o.fertile).not.toBeNull();
    expect(o.lhTesting).not.toBeNull();
  });

  it('hides fertile days, ovulation and test days when she says yes', () => {
    const o = buildOverview({ ...rows, medicine: true }, today);
    expect(o.fertileStatus).toEqual({ state: 'medicine' });
    expect(o.fertile).toBeNull();
    expect(o.lhTesting).toBeNull();
  });

  it('keeps the period window, day count and history exactly the same', () => {
    const on = buildOverview({ ...rows, medicine: true }, today);
    const off = buildOverview(rows, today);
    expect(on.prediction).toEqual(off.prediction);
    expect(on.day).toBe(off.day);
    expect(on.summary).toEqual(off.summary);
    expect(on.history).toEqual(off.history);
  });

  it('also hides an estimate from a positive ovulation test (irregular cycles)', () => {
    const positive = addDays(irregular.lastStart, 14);
    const tests = [{ date: positive, result: 'positive' as const }];
    const withTest = { days: irregular.days, tags: [], confirmed: [], tests };
    expect(buildOverview(withTest, positive).fertileStatus.state).toBe('shown');
    const o = buildOverview({ ...withTest, medicine: true }, positive);
    expect(o.fertileStatus.state).toBe('medicine');
    expect(o.fertile).toBeNull();
  });

  it('is the same "medicine" state while still learning', () => {
    const rowsTwo = { days: onlyTwoCycles.days, tags: [], confirmed: [], medicine: true };
    expect(buildOverview(rowsTwo, onlyTwoCycles.lastStart).fertileStatus.state).toBe('medicine');
  });
});
