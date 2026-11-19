import { addDays } from '../../lib/date';
import { weekStrip } from './week';

const today = '2026-11-19'; // a Thursday

describe('weekStrip', () => {
  it('shows 3 days before and after today, with weekdays', () => {
    const days = weekStrip(today, { flows: new Map(), window: null });
    expect(days.map((d) => d.date)).toEqual([
      '2026-11-16',
      '2026-11-17',
      '2026-11-18',
      today,
      '2026-11-20',
      '2026-11-21',
      '2026-11-22',
    ]);
    expect(days.map((d) => d.weekday)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(days.map((d) => d.dayOfMonth)).toEqual([16, 17, 18, 19, 20, 21, 22]);
    expect(days.filter((d) => d.isToday).map((d) => d.date)).toEqual([today]);
    expect(days.filter((d) => d.isFuture)).toHaveLength(3);
  });

  it('marks logged flow, the likely window and fertile days like the calendar', () => {
    const days = weekStrip(today, {
      flows: new Map([['2026-11-17', 'medium']]),
      window: { start: '2026-11-21', end: '2026-11-25' },
      fertile: {
        fertile: { start: '2026-11-14', end: '2026-11-18' },
        ovulation: { start: '2026-11-16', end: '2026-11-16' },
      },
      intimacy: new Set([today]),
      symptoms: new Set(['2026-11-18']),
    });
    const by = (date: string) => days.find((d) => d.date === date)!;
    expect(by('2026-11-17').flow).toBe('medium');
    expect(by('2026-11-17').fertility).toBeNull(); // never on a logged period day
    expect(by('2026-11-16').fertility).toBe('ovulation');
    expect(by('2026-11-18').fertility).toBe('fertile');
    expect(by('2026-11-18').hasSymptoms).toBe(true);
    expect(by(today).hasIntimacy).toBe(true);
    expect(by('2026-11-20').inWindow).toBe(false);
    expect(by('2026-11-21').inWindow).toBe(true);
    expect(by(addDays(today, 3)).inWindow).toBe(true);
  });
});
