// Words for predictions (CLAUDE.md §2.1): always a window, "likely between", never "due".
import { format } from '../../lib/date';
import type { Confidence, Prediction } from './logic';
import type { DateRange, PredictionRecord } from './outlook';

type WindowPrediction = Extract<Prediction, { state: 'window' }>;
type LearningPrediction = Extract<Prediction, { state: 'learning' }>;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function windowText({ window }: WindowPrediction, locale?: string): string {
  return `Likely between ${between(window, locale)}`;
}

/** A later period's window, e.g. "Jan 28 and Feb 6" (the card says "likely between"). */
export function between({ start, end }: DateRange, locale?: string): string {
  return `${format(start, { locale })} and ${format(end, { locale })}`;
}

const rangeName = ({ sign }: WindowPrediction) =>
  sign === null ? 'usual range' : 'expected range';

/** PLAN.md §6 wording; null when not late. */
export function lateText(prediction: WindowPrediction): string | null {
  const { daysLate } = prediction;
  if (daysLate <= 0) return null;
  return `Your period is ${plural(daysLate, 'day')} later than the ${rangeName(prediction)}`;
}

/** Why the window moved, and what to do if it already started. Null when not late. */
export function lateHint(prediction: WindowPrediction, locale?: string): string | null {
  const { daysLate, expected } = prediction;
  if (daysLate <= 0) return null;
  const range = `${format(expected.start, { locale })} to ${format(expected.end, { locale })}`;
  return `The ${rangeName(prediction)} was ${range}, so the window now starts today and moves forward each day. If your period already started, log its first day so predictions catch up.`;
}

/** What the window is based on, in one plain sentence. */
export function basisText({ sign, cyclesCounted }: WindowPrediction, locale?: string): string {
  if (sign === null) {
    return `Based on your last ${cyclesCounted} cycles. Recent ones count a little more.`;
  }
  const { source, date, luteal } = sign;
  const what = source === 'test' ? 'your positive ovulation test on' : 'fertile-type discharge on';
  const gap =
    luteal.cycles > 0
      ? `your own time from ovulation to period, about ${luteal.days} days`
      : `the typical ${luteal.days} days from ovulation to a period`;
  return `Based on ${what} ${format(date, { locale })} and ${gap}.`;
}

/** An honest look back: how often windows made this way held her real start days. */
export function recordText({ inside, checked }: PredictionRecord): string {
  return `Checked against your past cycles: ${inside} of your last ${checked} periods started inside the window.`;
}

export function learningText({ cyclesNeeded }: LearningPrediction): string {
  return `Still learning your cycle. ${plural(cyclesNeeded, 'more complete cycle')} until a likely window can be shown.`;
}

export const confidenceLabel: Record<Confidence, string> = {
  low: 'Low confidence',
  medium: 'Medium confidence',
  high: 'High confidence',
};

/** Filled dots on the ConfidenceChip, so confidence isn't shown by color alone. */
export const confidenceDots: Record<Confidence, 1 | 2 | 3> = { low: 1, medium: 2, high: 3 };
