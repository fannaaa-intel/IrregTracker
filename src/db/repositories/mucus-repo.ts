import { isMucus, type MucusEntry, type Mucus } from '../../features/fertility/mucus';
import type { LocalDate } from '../../lib/date';
import { runInTransaction } from '../transaction';
import type { Db } from '../types';

export type { MucusEntry } from '../../features/fertility/mucus';

/** Cervical discharge, one type per day. Health data: never log it (CLAUDE.md §1.3). */
export const mucusRepo = {
  /** Every logged day, oldest first. */
  async listAll(db: Db): Promise<MucusEntry[]> {
    const rows = await db.getAllAsync<{ date: string; type: string }>(
      'SELECT date, type FROM cervical_mucus ORDER BY date;',
    );
    return rows.flatMap((row) => (isMucus(row.type) ? [{ date: row.date, type: row.type }] : []));
  },

  async set(db: Db, date: LocalDate, type: Mucus): Promise<void> {
    await db.runAsync(
      `INSERT INTO cervical_mucus (date, type) VALUES (?, ?)
       ON CONFLICT(date) DO UPDATE SET type = excluded.type;`,
      [date, type],
    );
  },

  async delete(db: Db, date: LocalDate): Promise<void> {
    await db.runAsync('DELETE FROM cervical_mucus WHERE date = ?;', [date]);
  },

  /** Sets every day in `dates` to `type` (logging several days). One transaction. */
  async setMany(db: Db, dates: readonly LocalDate[], type: Mucus): Promise<void> {
    await mucusRepo.restoreMany(
      db,
      dates.map((date) => ({ date, type })),
    );
  },

  /** Puts days back exactly as given: a type sets the day, null clears it (Undo). */
  async restoreMany(
    db: Db,
    days: readonly { date: LocalDate; type: Mucus | null }[],
  ): Promise<void> {
    await runInTransaction(db, async (txn) => {
      for (const day of days) {
        if (day.type === null) {
          await txn.runAsync('DELETE FROM cervical_mucus WHERE date = ?;', [day.date]);
        } else {
          await txn.runAsync(
            `INSERT INTO cervical_mucus (date, type) VALUES (?, ?)
             ON CONFLICT(date) DO UPDATE SET type = excluded.type;`,
            [day.date, day.type],
          );
        }
      }
    });
  },
};
