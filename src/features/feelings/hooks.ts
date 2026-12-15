import { useDb } from '../../db/DatabaseProvider';
import { notifyDbChange, useLiveQuery } from '../../db/live-query';
import { feelingRepo } from '../../db/repositories/feeling-repo';
import type { LocalDate } from '../../lib/date';
import { normalizeFeeling } from './logic';

/** The feeling written on `date` ('' when none, undefined while loading) and a save. */
export function useDayFeeling(date: LocalDate) {
  const db = useDb();
  const entries = useLiveQuery((d) => feelingRepo.listAll(d));
  const feeling =
    entries === undefined ? undefined : (entries.find((e) => e.date === date)?.body ?? '');

  return {
    feeling,
    save: async (text: string) => {
      const body = normalizeFeeling(text);
      if (body === null) await feelingRepo.delete(db, date);
      else await feelingRepo.set(db, date, body);
      notifyDbChange();
    },
  };
}
