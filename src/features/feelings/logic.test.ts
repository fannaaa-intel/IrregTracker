import {
  FEELING_COUNTER_FROM,
  FEELING_MAX_LENGTH,
  feelingRemaining,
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
