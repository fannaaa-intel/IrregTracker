import { useDb } from '../../db/DatabaseProvider';
import { notifyDbChange, useLiveQuery } from '../../db/live-query';
import { periodDayRepo } from '../../db/repositories/period-day-repo';
import { settingRepo } from '../../db/repositories/setting-repo';
import type { LocalDate } from '../../lib/date';
import { backupNudge, firstLoggedOn } from './reminder';

/**
 * The backup reminder for Home and the last backup day for Settings. `nudge` is null when no
 * reminder is due; values are undefined while loading.
 */
export function useBackupReminder(today: LocalDate) {
  const db = useDb();
  const lastBackup = useLiveQuery((d) => settingRepo.getLastBackup(d));
  const snoozedOn = useLiveQuery((d) => settingRepo.getBackupSnoozed(d));
  const days = useLiveQuery((d) => periodDayRepo.listAll(d));
  const nudge =
    lastBackup === undefined || snoozedOn === undefined || days === undefined
      ? undefined
      : backupNudge({
          lastBackup,
          snoozedOn,
          firstLogged: firstLoggedOn(days.map((day) => day.createdAt)),
          today,
        });

  return {
    lastBackup,
    nudge,
    /** "Not now": ask again in BACKUP_REMINDER_DAYS. */
    snooze: async () => {
      await settingRepo.setBackupSnoozed(db, today);
      notifyDbChange();
    },
  };
}
