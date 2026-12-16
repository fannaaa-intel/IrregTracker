// The holiday look (owner request, Dec 16, 2026): festive colours and gentle snow from Dec 1
// through Jan 4, every year. Pure: `today` is passed in, nothing here reads the clock.
import { diffDays, parse, type LocalDate } from '@/lib/date';

/** First and last day of the season, as month and day (inclusive). Wraps over New Year. */
export const HOLIDAY_SEASON = {
  start: { month: 12, day: 1 },
  end: { month: 1, day: 4 },
} as const;

/** Shown in Settings so it's clear the look ends by itself. */
export const HOLIDAY_SEASON_LABEL = 'Dec 1 – Jan 4';

function monthDay(today: LocalDate): { year: number; month: number; day: number } {
  const [year, month, day] = parse(today).split('-').map(Number);
  return { year, month, day };
}

/** True from Dec 1 through Jan 4 (both inclusive). */
export function isHolidaySeason(today: LocalDate): boolean {
  const { month, day } = monthDay(today);
  const { start, end } = HOLIDAY_SEASON;
  if (month === start.month) return day >= start.day;
  if (month === end.month) return day <= end.day;
  return false;
}

export type HolidayGreeting = {
  kind: 'countdown' | 'christmas' | 'new-year';
  text: string;
};

/**
 * A short, warm line for Home during the season, or null outside it.
 * Dec 1–23 count down to Christmas, then Christmas Eve / Day, the days between, and New Year.
 */
export function holidayGreeting(today: LocalDate): HolidayGreeting | null {
  if (!isHolidaySeason(today)) return null;
  const { year, month, day } = monthDay(today);
  if (month === 1) return { kind: 'new-year', text: 'Happy New Year' };
  if (day === 31) return { kind: 'new-year', text: "New Year's Eve" };
  if (day === 25) return { kind: 'christmas', text: 'Merry Christmas' };
  if (day === 24) return { kind: 'christmas', text: 'Christmas Eve' };
  if (day > 25) return { kind: 'christmas', text: 'Happy holidays' };
  const left = diffDays(`${year}-12-25`, today);
  return { kind: 'countdown', text: `${left} ${left === 1 ? 'day' : 'days'} until Christmas` };
}
