import { addDays } from '../../lib/date';
import { regular } from '../__fixtures__/histories';
import { buildOverview } from '../cycles/overview';
import {
  CYCLE_REMINDER_TITLE,
  isCycleReminderId,
  NEUTRAL_BODY,
  normalizeCycleReminders,
  planCycleReminders,
  tapTarget,
} from './cycle-logic';

const ON = { enabled: true, details: true };
const overviewOn = (today: string) =>
  buildOverview({ days: regular.days, tags: [], confirmed: [] }, today);
const at = (date: string, hour = 8, minute = 0) => ({ date, hour, minute });

function plan(today: string, settings = ON, hour = 8) {
  const { prediction, fertile } = overviewOn(today);
  return planCycleReminders({ prediction, fertile }, settings, at(today, hour), 'en-US');
}

function usualOf(today: string) {
  const { prediction } = overviewOn(today);
  if (prediction.state !== 'window') throw new Error('expected a window');
  return prediction.usual;
}

describe('planCycleReminders', () => {
  const usual = usualOf(regular.lastStart);

  it('plans fertile, heads-up, start check and late check-ins, soonest first', () => {
    expect(plan(regular.lastStart).map((r) => [r.kind, r.date, r.hour])).toEqual([
      ['fertile-soon', addDays(overviewOn(regular.lastStart).fertile!.fertile.start, -1), 9],
      ['period-soon', addDays(usual.start, -2), 9],
      ['period-check', usual.start, 20],
      ['late-check', addDays(usual.end, 1), 9],
      ['late-check', addDays(usual.end, 3), 9],
      ['late-check', addDays(usual.end, 7), 9],
    ]);
  });

  it('says "1 day" late on the first check-in (singular) and gives ranges, not dates', () => {
    const reminders = plan(regular.lastStart);
    expect(reminders.find((r) => r.date === addDays(usual.end, 1))?.body).toMatch(
      /^Your period is 1 day later than the usual range\./,
    );
    expect(reminders.find((r) => r.kind === 'period-soon')?.body).toMatch(/between .+ and .+\./);
  });

  it('keeps the lock screen neutral unless details are on', () => {
    for (const r of plan(regular.lastStart, { enabled: true, details: false })) {
      expect(r.title).toBe(CYCLE_REMINDER_TITLE);
      expect(r.body).toBe(NEUTRAL_BODY);
    }
  });

  it('plans nothing when turned off', () => {
    expect(plan(regular.lastStart, { enabled: false, details: true })).toEqual([]);
  });

  it('only plans what is still ahead: the same-day reminder until its hour (boundary)', () => {
    const day = usual.start;
    const before = planCycleReminders(overviewOn(day), ON, at(day, 19, 59)).map((r) => r.kind);
    const after = planCycleReminders(overviewOn(day), ON, at(day, 20, 0)).map((r) => r.kind);
    expect(before).toContain('period-check');
    expect(after).not.toContain('period-check');
  });

  it('once late, keeps only the remaining check-ins (no heads-up, no fertile)', () => {
    const today = addDays(usual.end, 2);
    expect(plan(today).map((r) => [r.kind, r.date])).toEqual([
      ['late-check', addDays(usual.end, 3)],
      ['late-check', addDays(usual.end, 7)],
    ]);
  });

  it('uses ids it can recognise later for cancelling', () => {
    expect(plan(regular.lastStart).every((r) => isCycleReminderId(r.id))).toBe(true);
    expect(isCycleReminderId('kind-note-2026-11-18')).toBe(false);
  });
});

describe('with a positive ovulation test', () => {
  it('plans around the window from the test and says "expected range"', () => {
    const test = addDays(regular.lastStart, 18); // later than usual
    const tests = [{ date: test, result: 'positive' as const }];
    const { prediction } = buildOverview(
      { days: regular.days, tags: [], confirmed: [], tests },
      test,
    );
    if (prediction.state !== 'window') throw new Error('expected a window');
    const reminders = planCycleReminders({ prediction, fertile: null }, ON, at(test), 'en-US');
    expect(reminders.map((r) => [r.kind, r.date])).toEqual([
      ['period-soon', addDays(prediction.expected.start, -2)],
      ['period-check', prediction.expected.start],
      ...[1, 3, 7].map((d) => ['late-check', addDays(prediction.expected.end, d)]),
    ]);
    expect(reminders[2].body).toContain('later than the expected range');
  });
});

describe('tapTarget', () => {
  it('sends every planned reminder somewhere useful', () => {
    const targets = plan(regular.lastStart).map((r) => [r.kind, tapTarget(r.id)]);
    expect(Object.fromEntries(targets)).toEqual({
      'fertile-soon': 'home',
      'period-soon': 'home',
      'period-check': 'log-today',
      'late-check': 'calendar',
    });
    expect(tapTarget('cycle-reminder-period-end-check-2026-03-01')).toBe('log-today');
    expect(tapTarget('cycle-reminder-test-day-2026-03-01')).toBe('log-today');
  });

  it('ignores kind notes and unknown ids', () => {
    expect(tapTarget('kind-note-2026-03-01')).toBeNull();
    expect(tapTarget('cycle-reminder-something-2026-03-01')).toBeNull();
  });
});

describe('normalizeCycleReminders', () => {
  it('defaults to on with neutral text', () => {
    expect(normalizeCycleReminders(null)).toEqual({ enabled: true, details: false });
    expect(normalizeCycleReminders({ enabled: false })).toEqual({ enabled: false, details: false });
  });
});

describe('period end check-in', () => {
  const lastDay = addDays(regular.lastStart, 4);
  const withEnd = (now: ReturnType<typeof at>, details = true) => {
    const { prediction, fertile } = overviewOn(now.date);
    return planCycleReminders(
      { prediction, fertile, periodEnd: { lastDay } },
      { enabled: true, details },
      now,
      'en-US',
    ).filter((r) => r.kind === 'period-end-check');
  };

  it('asks at 8 PM the evening after the last logged period day', () => {
    expect(withEnd(at(lastDay, 10)).map((r) => [r.date, r.hour])).toEqual([
      [addDays(lastDay, 1), 20],
    ]);
    expect(withEnd(at(lastDay, 10))[0].body).toMatch(/^Still on your period\?/);
  });

  it('is dropped once that evening has passed, and neutral without details', () => {
    expect(withEnd(at(addDays(lastDay, 1), 20, 1))).toEqual([]);
    expect(withEnd(at(lastDay, 10), false)[0].body).toBe(NEUTRAL_BODY);
  });

  it('is planned even while predictions are still learning', () => {
    const learning = { state: 'learning', cyclesCounted: 1, cyclesNeeded: 2 } as const;
    const plan = planCycleReminders(
      { prediction: learning, fertile: null, periodEnd: { lastDay } },
      ON,
      at(lastDay, 10),
    );
    expect(plan.map((r) => r.kind)).toEqual(['period-end-check']);
  });
});

describe('ovulation test reminders', () => {
  const testing = { start: addDays(regular.lastStart, 9), end: addDays(regular.lastStart, 12) };
  const testDays = (now: ReturnType<typeof at>, details = true) => {
    const { prediction, fertile } = overviewOn(now.date);
    return planCycleReminders(
      { prediction, fertile, testing },
      { enabled: true, details },
      now,
      'en-US',
    ).filter((r) => r.kind === 'test-day');
  };

  it('reminds at midday on each testing day, saying "start" on the first', () => {
    const plan = testDays(at(regular.lastStart));
    expect(plan.map((r) => [r.date, r.hour])).toEqual(
      [9, 10, 11, 12].map((d) => [addDays(regular.lastStart, d), 12]),
    );
    expect(plan[0].body).toMatch(/^Ovulation test days start today\./);
    expect(plan[1].body).toMatch(/^Time for today's ovulation test\./);
    expect(new Set(plan.map((r) => r.id)).size).toBe(4);
  });

  it('skips days already past, and stays neutral without details', () => {
    expect(testDays(at(addDays(regular.lastStart, 11), 13))).toHaveLength(1);
    for (const r of testDays(at(regular.lastStart), false)) expect(r.body).toBe(NEUTRAL_BODY);
  });

  it('plans none without testing days or when reminders are off', () => {
    const { prediction, fertile } = overviewOn(regular.lastStart);
    expect(
      planCycleReminders({ prediction, fertile }, ON, at(regular.lastStart)).filter(
        (r) => r.kind === 'test-day',
      ),
    ).toEqual([]);
    expect(
      planCycleReminders(
        { prediction, fertile, testing },
        { enabled: false, details: true },
        at(regular.lastStart),
      ),
    ).toEqual([]);
  });
});
