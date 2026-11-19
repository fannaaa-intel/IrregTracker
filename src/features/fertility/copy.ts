// Words for fertile-day estimates. Calm and neutral: no assumption that she wants (or doesn't
// want) a pregnancy, or that she has a partner (CLAUDE.md §2.7). Always says it isn't contraception.
import { format, type LocalDate } from '../../lib/date';
import type { DayRange, FertileEstimate } from './logic';

const between = ({ start, end }: DayRange, locale?: string) =>
  `${format(start, { locale })} and ${format(end, { locale })}`;

export function fertileText({ fertile }: FertileEstimate, locale?: string): string {
  return `Likely between ${between(fertile, locale)}`;
}

export function ovulationText({ ovulation }: FertileEstimate, locale?: string): string {
  return `Ovulation happens on one day, most likely between ${between(ovulation, locale)}`;
}

/** Why no fertile days are shown when cycles vary a lot. Calm, and points to better options. */
export function irregularText(variation: number): string {
  return `Your recent cycles vary by ${variation} days, so calendar math would mark most of your cycle as fertile. That wouldn't help, so no fertile days are shown. Your body can still tell you: log egg-white or watery discharge, or a positive ovulation (LH) test, and the app will use it for this cycle. A doctor or nurse can also help.`;
}

export const MEDS_NOTE =
  "If you use hormonal birth control or take medicine that changes your cycle, these estimates don't apply.";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function basisText({
  cyclesUsed,
  rough,
  source,
  testDate,
  signDate,
  luteal,
}: FertileEstimate): string {
  if (source === 'test' && testDate !== undefined) {
    return `From your positive ovulation test on ${format(testDate)}.`;
  }
  if (source === 'mucus' && signDate !== undefined) {
    return `From the egg-white or watery discharge you logged, most recently on ${format(signDate)}. It moves on if you log more.`;
  }
  const cycles = `your last ${cyclesUsed} cycles`;
  const own =
    luteal !== undefined && luteal.cycles > 0
      ? ` and your own luteal phase of about ${plural(luteal.days, 'day')} (from ${plural(luteal.cycles, 'positive ovulation test')})`
      : '';
  return rough ? `A rough estimate from ${cycles}${own}.` : `An estimate from ${cycles}${own}.`;
}

/** When to use ovulation (LH) test strips this cycle. Null once the last testing day has passed. */
export function testingText(
  testing: { start: LocalDate; end: LocalDate } | null,
  today: LocalDate,
  locale?: string,
): string | null {
  if (testing === null || today > testing.end) return null;
  const from = today >= testing.start ? 'today' : format(testing.start, { locale });
  return `Using ovulation tests? Test once a day from ${from} until you get a positive (up to ${format(testing.end, { locale })}).`;
}

/** Under a discharge-based estimate: a sign, not a guarantee, and no day is "safe". */
export const SIGN_NOTE =
  "Discharge is a helpful sign, not a guarantee, and days without it aren't safe days.";

export const NOT_CONTRACEPTION =
  "This isn't a form of contraception. Cycles can shift, so if you're not planning a pregnancy, use protection like condoms every time.";

export const FERTILE_PAUSED =
  'Fertile-day estimates come back once your next period is logged, because this cycle is running longer than your usual range.';

export const FERTILE_LEARNING = 'Fertile-day estimates appear once 3 complete cycles are logged.';

/** Settings question (docs/HEALTH_RULES.md "Medicines"). Neutral: no reason is asked. */
export const MEDICINE_QUESTION =
  'Are you using hormonal birth control or a medicine that changes your cycle?';

export const MEDICINE_ON =
  "Fertile days, ovulation and cycle phases are hidden. Hormonal birth control and some medicines stop or shift ovulation, so estimates from your past cycles wouldn't fit. Your next-period window still shows.";

export const MEDICINE_OFF =
  'If you start one, choose Yes and the app stops estimating fertile days and phases.';

/** Under the Fertile days switch while the answer above is Yes. */
export const MEDICINE_HIDES_FERTILE =
  'Not shown while you use birth control or medicine that changes your cycle.';
