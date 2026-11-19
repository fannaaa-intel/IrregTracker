import {
  canSave,
  doneText,
  kindHint,
  saveLabel,
  selectPrompt,
  snapshotOf,
  type MultiChoice,
} from './multi';

const period: MultiChoice = { kind: 'period', flow: 'medium' };
const symptoms: MultiChoice = { kind: 'symptoms', symptoms: ['cramps', 'bloating'] };
const noSymptoms: MultiChoice = { kind: 'symptoms', symptoms: [] };
const discharge: MultiChoice = { kind: 'discharge', type: 'egg-white' };

describe('logging several days', () => {
  it('needs at least 1 day, and at least 1 symptom when adding symptoms', () => {
    expect(canSave(period, 0)).toBe(false);
    expect(canSave(period, 1)).toBe(true);
    expect(canSave(noSymptoms, 3)).toBe(false);
    expect(canSave(symptoms, 1)).toBe(true);
    expect(canSave(discharge, 2)).toBe(true);
  });

  it('labels the button with the day count (1 day vs 2 days)', () => {
    expect(saveLabel(period, 0)).toBe('Save');
    expect(saveLabel(period, 1)).toBe('Save 1 day');
    expect(saveLabel(discharge, 2)).toBe('Save 2 days');
    expect(saveLabel(symptoms, 3)).toBe('Add to 3 days');
  });

  it('confirms what was saved in plain words', () => {
    expect(doneText(period, 3)).toBe('Logged 3 days, medium flow.');
    expect(doneText(symptoms, 1)).toBe('Added cramps and bloating to 1 day.');
    expect(doneText(discharge, 2)).toBe('Logged egg white discharge on 2 days.');
  });

  it('explains what saving does, without exclamation marks', () => {
    expect(selectPrompt.period).toBe('Select the days you had your period');
    expect(kindHint.symptoms).toMatch(/Nothing is removed/);
    expect(kindHint.discharge).toMatch(/wettest or most stretchy/);
    for (const text of Object.values(kindHint)) expect(text).not.toContain('!');
  });

  it('remembers what each selected day held before, for Undo', () => {
    const current = {
      flows: new Map([['2026-03-04', 'heavy' as const]]),
      symptoms: [{ date: '2026-03-05', type: 'acne' as const }],
      mucus: [{ date: '2026-03-04', type: 'creamy' as const }],
    };
    const dates = ['2026-03-04', '2026-03-05'];
    expect(snapshotOf('period', dates, current)).toEqual({
      kind: 'period',
      days: [
        { date: '2026-03-04', flow: 'heavy' },
        { date: '2026-03-05', flow: null },
      ],
    });
    expect(snapshotOf('symptoms', dates, current).days).toEqual([
      { date: '2026-03-04', types: [] },
      { date: '2026-03-05', types: ['acne'] },
    ]);
    expect(snapshotOf('discharge', dates, current).days).toEqual([
      { date: '2026-03-04', type: 'creamy' },
      { date: '2026-03-05', type: null },
    ]);
  });
});
