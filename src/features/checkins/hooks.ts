import { useDb } from '../../db/DatabaseProvider';
import { notifyDbChange, useLiveQuery } from '../../db/live-query';
import { settingRepo } from '../../db/repositories/setting-repo';
import type { LocalDate } from '../../lib/date';
import { useCycleActions, type CycleOverview } from '../cycles/hooks';
import type { TagReason } from '../cycles/tags';
import { pickCheckIn, type CheckIn } from './logic';

/**
 * The one check-in question for Home, or null. Answers are stored with the dismissed flag ids
 * (same setting, own prefixes), so an answered question never comes back.
 */
export function useCheckIn(overview: CycleOverview | undefined, today: LocalDate) {
  const db = useDb();
  const dismissed = useLiveQuery((d) => settingRepo.getDismissedFlags(d));
  const { setTag } = useCycleActions();

  const checkIn: CheckIn | null =
    overview === undefined || dismissed === undefined
      ? null
      : pickCheckIn(overview.history, overview.tags, today, dismissed);

  return {
    checkIn,
    /** "It ended" / "No, it was normal": hide this question for good. */
    answer: async (id: string) => {
      await settingRepo.dismissFlag(db, id);
      notifyDbChange(); // also re-plans reminders, so the period-end reminder is cancelled
    },
    /** Tags the unusual cycle (left out of predictions); the question then goes away. */
    tag: (cycleStart: LocalDate, reason: TagReason) => setTag(cycleStart, reason),
  };
}
