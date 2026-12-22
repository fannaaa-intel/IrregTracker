import type { LocalDate } from '../../lib/date';
import { isSymptom, type Symptom } from '../../features/symptoms/logic';
import { runInTransaction } from '../transaction';
import type { Db } from '../types';

export type SymptomEntry = { date: LocalDate; type: Symptom };

export const symptomRepo = {
  /** Every logged symptom, oldest first. Unknown types (from a newer app) are skipped. */
  async listAll(db: Db): Promise<SymptomEntry[]> {
    const rows = await db.getAllAsync<{ date: string; type: string }>(
      'SELECT date, type FROM symptom ORDER BY date, type;',
    );
    return rows.flatMap((row) => (isSymptom(row.type) ? [{ date: row.date, type: row.type }] : []));
  },

  /**
   * Adds one symptom to `date`, or removes it if it's there. It looks at what's saved, not at what
   * the screen last showed, so quick taps on several symptoms never undo each other.
   */
  async toggle(db: Db, date: LocalDate, type: Symptom): Promise<void> {
    await runInTransaction(db, async (txn) => {
      const removed = await txn.runAsync('DELETE FROM symptom WHERE date = ? AND type = ?;', [
        date,
        type,
      ]);
      if (removed.changes > 0) return;
      await txn.runAsync('INSERT INTO symptom (date, type) VALUES (?, ?);', [date, type]);
    });
  },

  /** Replaces the symptoms logged on `date` with exactly `types` (empty clears the day). */
  async setForDate(db: Db, date: LocalDate, types: readonly Symptom[]): Promise<void> {
    await runInTransaction(db, async (txn) => {
      await txn.runAsync('DELETE FROM symptom WHERE date = ?;', [date]);
      for (const type of types) {
        await txn.runAsync('INSERT INTO symptom (date, type) VALUES (?, ?);', [date, type]);
      }
    });
  },

  /** Adds `types` to every day in `dates`, keeping what's already there. One transaction. */
  async addToDates(db: Db, dates: readonly LocalDate[], types: readonly Symptom[]): Promise<void> {
    await runInTransaction(db, async (txn) => {
      for (const date of dates) {
        for (const type of types) {
          await txn.runAsync('INSERT OR IGNORE INTO symptom (date, type) VALUES (?, ?);', [
            date,
            type,
          ]);
        }
      }
    });
  },

  /** Puts several days back to exactly `types` each (Undo). One transaction. */
  async restoreMany(
    db: Db,
    days: readonly { date: LocalDate; types: readonly Symptom[] }[],
  ): Promise<void> {
    await runInTransaction(db, async (txn) => {
      for (const day of days) {
        await txn.runAsync('DELETE FROM symptom WHERE date = ?;', [day.date]);
        for (const type of day.types) {
          await txn.runAsync('INSERT INTO symptom (date, type) VALUES (?, ?);', [day.date, type]);
        }
      }
    });
  },
};
