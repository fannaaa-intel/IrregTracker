import { addDays } from '../../lib/date';
import {
  BACKUP_REMINDER_DAYS,
  backupNudge,
  backupNudgeText,
  firstLoggedOn,
  lastBackupText,
  type BackupReminderInput,
} from './reminder';

const today = '2026-11-19';
const daysAgo = (n: number) => addDays(today, -n);
const input = (over: Partial<BackupReminderInput>): BackupReminderInput => ({
  lastBackup: null,
  snoozedOn: null,
  firstLogged: daysAgo(200),
  today,
  ...over,
});

describe('backupNudge', () => {
  it('waits 30 days after the last backup (29 vs 30 vs 31)', () => {
    expect(BACKUP_REMINDER_DAYS).toBe(30);
    expect(backupNudge(input({ lastBackup: daysAgo(29) }))).toBeNull();
    expect(backupNudge(input({ lastBackup: daysAgo(30) }))).toEqual({ daysSince: 30 });
    expect(backupNudge(input({ lastBackup: daysAgo(31) }))).toEqual({ daysSince: 31 });
  });

  it('never asks on a new install: counts from the first log when there is no backup', () => {
    expect(backupNudge(input({ firstLogged: daysAgo(0) }))).toBeNull();
    expect(backupNudge(input({ firstLogged: daysAgo(29) }))).toBeNull();
    expect(backupNudge(input({ firstLogged: daysAgo(30) }))).toEqual({ daysSince: null });
  });

  it('says nothing when nothing is logged', () => {
    expect(backupNudge(input({ firstLogged: null }))).toBeNull();
    expect(backupNudge(input({ firstLogged: null, lastBackup: daysAgo(90) }))).toBeNull();
  });

  it('stays away for 30 days after "Not now" (29 vs 30)', () => {
    const old = { lastBackup: daysAgo(90) };
    expect(backupNudge(input({ ...old, snoozedOn: daysAgo(0) }))).toBeNull();
    expect(backupNudge(input({ ...old, snoozedOn: daysAgo(29) }))).toBeNull();
    expect(backupNudge(input({ ...old, snoozedOn: daysAgo(30) }))).toEqual({ daysSince: 90 });
  });

  it('a recent backup wins over an old "Not now"', () => {
    expect(backupNudge(input({ lastBackup: daysAgo(3), snoozedOn: daysAgo(60) }))).toBeNull();
  });

  it('stays quiet if the phone clock moved back before the last backup', () => {
    expect(backupNudge(input({ lastBackup: addDays(today, 5) }))).toBeNull();
  });
});

describe('firstLoggedOn', () => {
  it('finds the earliest readable record day, in local time', () => {
    const at = (d: number) => new Date(2026, 9, d, 12).toISOString();
    expect(firstLoggedOn([at(20), at(3), 'garbage', at(11)])).toBe('2026-10-03');
  });

  it('is null with nothing logged', () => {
    expect(firstLoggedOn([])).toBeNull();
    expect(firstLoggedOn(['garbage'])).toBeNull();
  });
});

describe('backup wording', () => {
  it('Home card: calm, with or without an earlier backup', () => {
    expect(backupNudgeText({ daysSince: 34 })).toBe(
      'Your last backup was 34 days ago. Everything is kept only on this phone, so a backup keeps it safe if the phone is lost or reset.',
    );
    expect(backupNudgeText({ daysSince: null })).toMatch(/^You haven't saved a backup yet\. /);
    expect(backupNudgeText({ daysSince: 34 })).not.toMatch(/!/);
  });

  it('Settings line', () => {
    expect(lastBackupText(null, today)).toBe('No backup saved on this phone yet');
    expect(lastBackupText(today, today)).toBe('Last backup: today');
    expect(lastBackupText(daysAgo(1), today)).toBe('Last backup: yesterday');
    expect(lastBackupText('2026-10-16', today, 'en-US')).toBe('Last backup: Oct 16, 34 days ago');
    expect(lastBackupText('2026-11-25', today, 'en-US')).toBe('Last backup: Nov 25');
  });
});
