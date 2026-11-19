import { useDb } from '../../db/DatabaseProvider';
import { notifyDbChange, useLiveQuery } from '../../db/live-query';
import { mucusRepo } from '../../db/repositories/mucus-repo';
import { ovulationTestRepo } from '../../db/repositories/ovulation-test-repo';
import { settingRepo } from '../../db/repositories/setting-repo';
import type { LocalDate } from '../../lib/date';
import type { Mucus } from './mucus';
import type { TestResult } from './tests';

/** Settings → Birth control and medicine (undefined while loading). */
export function useCycleMedicine() {
  const db = useDb();
  const on = useLiveQuery((d) => settingRepo.isCycleMedicineOn(d));
  return {
    on,
    set: async (next: boolean) => {
      await settingRepo.setCycleMedicine(db, next);
      notifyDbChange(); // Home, the calendar and reminders all follow
    },
  };
}

/** The ovulation test logged on `date` (null for none, undefined while loading), and actions. */
export function useDayOvulationTest(date: LocalDate) {
  const db = useDb();
  const tests = useLiveQuery((d) => ovulationTestRepo.listAll(d));
  const result =
    tests === undefined ? undefined : (tests.find((t) => t.date === date)?.result ?? null);

  return {
    result,
    set: async (next: TestResult) => {
      await ovulationTestRepo.set(db, date, next);
      notifyDbChange();
    },
    clear: async () => {
      await ovulationTestRepo.delete(db, date);
      notifyDbChange();
    },
  };
}

/** The discharge logged on `date` (null for none, undefined while loading), and actions. */
export function useDayMucus(date: LocalDate) {
  const db = useDb();
  const entries = useLiveQuery((d) => mucusRepo.listAll(d));
  const type =
    entries === undefined ? undefined : (entries.find((e) => e.date === date)?.type ?? null);

  return {
    type,
    set: async (next: Mucus) => {
      await mucusRepo.set(db, date, next);
      notifyDbChange();
    },
    clear: async () => {
      await mucusRepo.delete(db, date);
      notifyDbChange();
    },
  };
}
