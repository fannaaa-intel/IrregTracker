import type { LocalDate } from '../../lib/date';
import type { Db } from '../types';

export type FeelingEntry = { date: LocalDate; body: string };

/** "How you feel" in her own words, one line per day. Health data: never log it (CLAUDE.md §1.3). */
export const feelingRepo = {
  /** Every entry, oldest first. */
  async listAll(db: Db): Promise<FeelingEntry[]> {
    return db.getAllAsync<FeelingEntry>('SELECT date, body FROM feeling ORDER BY date;');
  },

  /** Saves the feeling for `date`, replacing any earlier one. */
  async set(db: Db, date: LocalDate, body: string): Promise<void> {
    await db.runAsync(
      `INSERT INTO feeling (date, body) VALUES (?, ?)
       ON CONFLICT(date) DO UPDATE SET body = excluded.body;`,
      [date, body],
    );
  },

  async delete(db: Db, date: LocalDate): Promise<void> {
    await db.runAsync('DELETE FROM feeling WHERE date = ?;', [date]);
  },
};
