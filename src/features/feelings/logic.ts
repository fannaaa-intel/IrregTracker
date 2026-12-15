// "How you feel" in her own words: one short free-text line per day, next to the symptom chips.
// Pure. The text is health data: never log it (CLAUDE.md §1.3). The app never interprets it.
import { normalizeNote, remainingText } from '../notes/logic';

/** A sentence or two; longer thoughts belong in the day's note. */
export const FEELING_MAX_LENGTH = 200;
/** Show the remaining characters once she gets close to the limit. */
export const FEELING_COUNTER_FROM = 160;

/** The text to store: trimmed and capped, or null when there's nothing left (deletes it). */
export function normalizeFeeling(text: string): string | null {
  return normalizeNote(text, FEELING_MAX_LENGTH);
}

/** "12 characters left", or null while far from the limit. */
export function feelingRemaining(text: string): string | null {
  return remainingText(text, FEELING_MAX_LENGTH, FEELING_COUNTER_FROM);
}

/** History shows this many of her latest feelings before "Show all". */
export const FEELINGS_PREVIEW_COUNT = 3;

type Dated = { date: string; body: string };

/**
 * What History's card lists: newest first, only the latest few unless expanded, and how many
 * more there are to show.
 */
export function feelingsToShow<T extends Dated>(
  entries: readonly T[],
  expanded: boolean,
): { shown: T[]; more: number } {
  const newest = [...entries].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const shown = expanded ? newest : newest.slice(0, FEELINGS_PREVIEW_COUNT);
  return { shown, more: newest.length - shown.length };
}
