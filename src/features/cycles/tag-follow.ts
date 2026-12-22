// Keeps a cycle's tag when its first day is corrected. Pure.
// Tags are stored under the cycle's start date, but cycles are derived from the logged days, so
// adding a missed day (or removing a wrong one) moves the start. Without this the tag would come
// loose and an odd cycle she left out would quietly count toward predictions again.
import { diffDays, type LocalDate } from '../../lib/date';
import type { CycleHistory } from './logic';

/** A start that moved by more than this many days is treated as a different cycle. */
export const TAG_FOLLOW_DAYS = 7;

/** `cycleStart` is the cycle the tag belongs to now; `storedAs` is the date it's saved under. */
export type Followed<T> = T & { storedAs: LocalDate };

/** Moves each tag whose cycle start is gone to the nearest untagged start, if one is close. */
export function followTags<T extends { cycleStart: LocalDate }>(
  history: CycleHistory,
  tags: readonly T[],
): Followed<T>[] {
  const starts = history.closed.map((cycle) => cycle.start);
  if (history.open !== null) starts.push(history.open.start);
  const known = new Set(starts);
  const taken = new Set(tags.map((tag) => tag.cycleStart).filter((start) => known.has(start)));

  return tags.map((tag) => {
    const storedAs = tag.cycleStart;
    if (known.has(storedAs)) return { ...tag, storedAs };
    const away = (start: LocalDate) => Math.abs(diffDays(start, storedAs));
    const [nearest] = starts
      .filter((start) => !taken.has(start) && away(start) <= TAG_FOLLOW_DAYS)
      .sort((a, b) => away(a) - away(b));
    if (nearest === undefined) return { ...tag, storedAs };
    taken.add(nearest);
    return { ...tag, cycleStart: nearest, storedAs };
  });
}
