import { useDb } from '../../db/DatabaseProvider';
import { notifyDbChange, useLiveQuery } from '../../db/live-query';
import { feelingRepo, type FeelingEntry } from '../../db/repositories/feeling-repo';
import type { LocalDate } from '../../lib/date';
import { normalizeFeeling } from './logic';

/** Every feeling she wrote, kept up to date after each write. */
export function useFeelings(): FeelingEntry[] | undefined {
  return useLiveQuery((db) => feelingRepo.listAll(db));
}

/** The feeling written on `date` ('' when none, undefined while loading) and a save. */
export function useDayFeeling(date: LocalDate) {
  const db = useDb();
  const entries = useFeelings();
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
