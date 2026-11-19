import { basisText, irregularText, SIGN_NOTE, testingText } from './copy';
import type { FertileEstimate } from './logic';

const base: FertileEstimate = {
  fertile: { start: '2026-11-10', end: '2026-11-20' },
  ovulation: { start: '2026-11-13', end: '2026-11-17' },
  cyclesUsed: 6,
  rough: false,
  source: 'cycles',
};

describe('fertile-sign wording', () => {
  it('names her own luteal phase when the estimate uses it', () => {
    expect(basisText(base)).toBe('An estimate from your last 6 cycles.');
    expect(basisText({ ...base, luteal: { days: 12, cycles: 2 } })).toBe(
      'An estimate from your last 6 cycles and your own luteal phase of about 12 days (from 2 positive ovulation tests).',
    );
  });

  it('says a discharge estimate comes from her logs and moves with them', () => {
    const text = basisText({ ...base, source: 'mucus', signDate: '2026-11-14' });
    expect(text).toMatch(/^From the egg-white or watery discharge you logged, most recently on /);
    expect(text).toContain('It moves on if you log more.');
  });

  it('never presents a day as safe', () => {
    expect(SIGN_NOTE).toContain("aren't safe days");
    expect(SIGN_NOTE).not.toContain('!');
  });

  it('points irregular cycles to body signs, calmly', () => {
    const text = irregularText(11);
    expect(text).toContain('egg-white or watery discharge');
    expect(text).toContain('positive ovulation (LH) test');
    expect(text).not.toMatch(/!|PCOS|disorder|problem/i);
  });
});

describe('testingText', () => {
  const testing = { start: '2026-11-12', end: '2026-11-19' };

  it('gives the first testing day before it comes, then "today"', () => {
    expect(testingText(testing, '2026-11-05', 'en-US')).toBe(
      'Using ovulation tests? Test once a day from Nov 12 until you get a positive (up to Nov 19).',
    );
    expect(testingText(testing, '2026-11-12', 'en-US')).toMatch(/from today until/);
    expect(testingText(testing, '2026-11-19', 'en-US')).toMatch(/from today until/);
  });

  it('is gone after the last testing day, or without testing days', () => {
    expect(testingText(testing, '2026-11-20')).toBeNull();
    expect(testingText(null, '2026-11-12')).toBeNull();
  });
});
