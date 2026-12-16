import { holidayGreeting, isHolidaySeason } from './logic';

describe('isHolidaySeason', () => {
  it('starts on Dec 1, not Nov 30', () => {
    expect(isHolidaySeason('2026-11-30')).toBe(false);
    expect(isHolidaySeason('2026-12-01')).toBe(true);
  });

  it('runs through New Year', () => {
    expect(isHolidaySeason('2026-12-16')).toBe(true);
    expect(isHolidaySeason('2026-12-31')).toBe(true);
    expect(isHolidaySeason('2027-01-01')).toBe(true);
  });

  it('ends after Jan 4, not on it', () => {
    expect(isHolidaySeason('2027-01-04')).toBe(true);
    expect(isHolidaySeason('2027-01-05')).toBe(false);
  });

  it('is off the rest of the year and comes back next December', () => {
    expect(isHolidaySeason('2027-02-04')).toBe(false);
    expect(isHolidaySeason('2027-07-15')).toBe(false);
    expect(isHolidaySeason('2027-12-01')).toBe(true);
  });

  it('rejects malformed dates', () => {
    expect(() => isHolidaySeason('2026-12-32')).toThrow(RangeError);
  });
});

describe('holidayGreeting', () => {
  it('is null outside the season', () => {
    expect(holidayGreeting('2026-11-30')).toBeNull();
    expect(holidayGreeting('2027-01-05')).toBeNull();
  });

  it('counts down to Christmas', () => {
    expect(holidayGreeting('2026-12-01')).toEqual({
      kind: 'countdown',
      text: '24 days until Christmas',
    });
    expect(holidayGreeting('2026-12-16')?.text).toBe('9 days until Christmas');
    expect(holidayGreeting('2026-12-23')?.text).toBe('2 days until Christmas');
  });

  it('names Christmas Eve and Christmas Day', () => {
    expect(holidayGreeting('2026-12-24')).toEqual({ kind: 'christmas', text: 'Christmas Eve' });
    expect(holidayGreeting('2026-12-25')).toEqual({ kind: 'christmas', text: 'Merry Christmas' });
  });

  it('says happy holidays between Christmas and New Year', () => {
    expect(holidayGreeting('2026-12-26')?.text).toBe('Happy holidays');
    expect(holidayGreeting('2026-12-30')?.text).toBe('Happy holidays');
  });

  it("covers New Year's Eve through Jan 4", () => {
    expect(holidayGreeting('2026-12-31')).toEqual({ kind: 'new-year', text: "New Year's Eve" });
    expect(holidayGreeting('2027-01-01')?.text).toBe('Happy New Year');
    expect(holidayGreeting('2027-01-04')?.text).toBe('Happy New Year');
  });
});
