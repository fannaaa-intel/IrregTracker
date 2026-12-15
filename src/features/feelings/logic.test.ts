import {
  FEELINGS_PREVIEW_COUNT,
  FEELING_COUNTER_FROM,
  FEELING_MAX_LENGTH,
  feelingRemaining,
  feelingsToShow,
  normalizeFeeling,
} from './logic';

describe('normalizeFeeling', () => {
  it('trims and keeps real text', () => {
    expect(normalizeFeeling('  calm but a bit low \n')).toBe('calm but a bit low');
  });

  it('turns empty or blank text into null (the feeling is removed)', () => {
    expect(normalizeFeeling('')).toBeNull();
    expect(normalizeFeeling('  \n ')).toBeNull();
  });

  it('caps the length at the limit (boundary)', () => {
    expect(normalizeFeeling('a'.repeat(FEELING_MAX_LENGTH))).toHaveLength(FEELING_MAX_LENGTH);
    expect(normalizeFeeling('a'.repeat(FEELING_MAX_LENGTH + 1))).toHaveLength(FEELING_MAX_LENGTH);
  });
});

describe('feelingRemaining', () => {
  it('stays quiet until close to the limit (boundary)', () => {
    expect(feelingRemaining('a'.repeat(FEELING_COUNTER_FROM - 1))).toBeNull();
    expect(feelingRemaining('a'.repeat(FEELING_COUNTER_FROM))).toBe('40 characters left');
    expect(feelingRemaining('a'.repeat(FEELING_MAX_LENGTH - 1))).toBe('1 character left');
    expect(feelingRemaining('a'.repeat(FEELING_MAX_LENGTH))).toBe('0 characters left');
  });
});

describe('feelingsToShow', () => {
  // Made-up entries, deliberately out of order.
  const entries = ['2026-03-02', '2026-03-05', '2026-03-01', '2026-03-04', '2026-03-03'].map(
    (date) => ({ date, body: `Made-up feeling on ${date}.` }),
  );

  it('lists the newest first and keeps only the latest few until expanded', () => {
    const { shown, more } = feelingsToShow(entries, false);
    expect(shown.map((e) => e.date)).toEqual(['2026-03-05', '2026-03-04', '2026-03-03']);
    expect(more).toBe(entries.length - FEELINGS_PREVIEW_COUNT);
  });

  it('shows everything when expanded', () => {
    const { shown, more } = feelingsToShow(entries, true);
    expect(shown).toHaveLength(entries.length);
    expect(shown[shown.length - 1].date).toBe('2026-03-01');
    expect(more).toBe(0);
  });

  it('has nothing more to show at exactly the preview count (boundary)', () => {
    expect(feelingsToShow(entries.slice(0, FEELINGS_PREVIEW_COUNT), false).more).toBe(0);
    expect(feelingsToShow(entries.slice(0, FEELINGS_PREVIEW_COUNT + 1), false).more).toBe(1);
  });

  it('is empty with nothing written', () => {
    expect(feelingsToShow([], false)).toEqual({ shown: [], more: 0 });
  });
});
