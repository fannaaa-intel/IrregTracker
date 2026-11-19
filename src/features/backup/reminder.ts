// A gentle backup reminder. Everything lives only on this phone, so a lost or reset phone loses it
// unless she has a backup. Pure: dates in, plain data out; `today` is passed in.
import { diffDays, format, localDateOfInstant, type LocalDate } from '../../lib/date';

/** Ask again after this many days without a backup, and after "Not now". Product decision. */
export const BACKUP_REMINDER_DAYS = 30;

export type BackupReminderInput = {
  /** The day she last saved a backup on this phone, or null if never. */
  lastBackup: LocalDate | null;
  /** The day she last tapped "Not now" (or restored a backup), or null. */
  snoozedOn: LocalDate | null;
  /** The day she first logged anything on this phone, or null with nothing logged. */
  firstLogged: LocalDate | null;
  today: LocalDate;
};

/** `daysSince` is null when she has never saved a backup on this phone. */
export type BackupNudge = { daysSince: number | null };

/**
 * The Home reminder, or null. It waits BACKUP_REMINDER_DAYS after the last backup (or after she
 * started logging, if she never saved one) and after the last "Not now", so it asks at most once
 * a month and never on a brand-new install.
 */
export function backupNudge({
  lastBackup,
  snoozedOn,
  firstLogged,
  today,
}: BackupReminderInput): BackupNudge | null {
  if (firstLogged === null) return null;
  const since = lastBackup ?? firstLogged;
  if (diffDays(today, since) < BACKUP_REMINDER_DAYS) return null;
  if (snoozedOn !== null && diffDays(today, snoozedOn) < BACKUP_REMINDER_DAYS) return null;
  return { daysSince: lastBackup === null ? null : diffDays(today, lastBackup) };
}

/**
 * The first day anything was logged on this phone, from the period-day records' created_at
 * timestamps (restored rows keep theirs). Null with nothing logged.
 */
export function firstLoggedOn(createdAts: readonly string[]): LocalDate | null {
  let first: LocalDate | null = null;
  for (const instant of createdAts) {
    const date = localDateOfInstant(instant);
    if (date !== null && (first === null || date < first)) first = date;
  }
  return first;
}

const KEPT_HERE =
  'Everything is kept only on this phone, so a backup keeps it safe if the phone is lost or reset.';

/** The Home card's sentence. */
export function backupNudgeText({ daysSince }: BackupNudge): string {
  if (daysSince === null) return `You haven't saved a backup yet. ${KEPT_HERE}`;
  return `Your last backup was ${daysSince} days ago. ${KEPT_HERE}`;
}

/** Settings → Your data, e.g. "Last backup: Oct 16, 34 days ago". */
export function lastBackupText(
  lastBackup: LocalDate | null,
  today: LocalDate,
  locale?: string,
): string {
  if (lastBackup === null) return 'No backup saved on this phone yet';
  const days = diffDays(today, lastBackup);
  if (days === 0) return 'Last backup: today';
  if (days === 1) return 'Last backup: yesterday';
  const date = format(lastBackup, { locale });
  // A backup "in the future" means the phone's clock moved; just show the date.
  return days < 0 ? `Last backup: ${date}` : `Last backup: ${date}, ${days} days ago`;
}
