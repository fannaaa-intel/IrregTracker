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
