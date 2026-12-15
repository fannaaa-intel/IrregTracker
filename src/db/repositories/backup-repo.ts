import { runInTransaction } from '../transaction';
import type { Db } from '../types';

// Whole-database snapshot for encrypted backups (features/backup). SQL stays here (CLAUDE.md §4.2).
export type DbSnapshot = {
  schemaVersion: number;
  periodDays: { date: string; flow: string; createdAt: string; updatedAt: string }[];
  cycleTags: { cycleStart: string; reason: string; note: string | null; exclude: boolean }[];
  settings: { key: string; value: string }[];
  symptoms: { date: string; type: string }[];
  intimacy: { date: string; protection: string }[];
  notes: { date: string; body: string }[];
  ovulationTests: { date: string; result: string }[];
  mucus: { date: string; type: string }[];
  feelings: { date: string; body: string }[];
};

type DayRow = { date: string; flow: string; created_at: string; updated_at: string };
type TagRow = { cycle_start: string; reason: string; note: string | null; exclude: number };

export const backupRepo = {
  /** Every row, except settings in `skipSettings` (device-only, such as app lock). */
  async readAll(db: Db, skipSettings: readonly string[] = []): Promise<DbSnapshot> {
    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
    const days = await db.getAllAsync<DayRow>(
      'SELECT date, flow, created_at, updated_at FROM period_day ORDER BY date;',
    );
    const tags = await db.getAllAsync<TagRow>(
      'SELECT cycle_start, reason, note, exclude FROM cycle_tag ORDER BY cycle_start;',
    );
    const settings = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM setting ORDER BY key;',
    );
    const symptoms = await db.getAllAsync<{ date: string; type: string }>(
      'SELECT date, type FROM symptom ORDER BY date, type;',
    );
    const intimacy = await db.getAllAsync<{ date: string; protection: string }>(
      'SELECT date, protection FROM intimacy ORDER BY date;',
    );
    const notes = await db.getAllAsync<{ date: string; body: string }>(
      'SELECT date, body FROM note ORDER BY date;',
    );
    const ovulationTests = await db.getAllAsync<{ date: string; result: string }>(
      'SELECT date, result FROM ovulation_test ORDER BY date;',
    );
    const mucus = await db.getAllAsync<{ date: string; type: string }>(
      'SELECT date, type FROM cervical_mucus ORDER BY date;',
    );
    const feelings = await db.getAllAsync<{ date: string; body: string }>(
      'SELECT date, body FROM feeling ORDER BY date;',
    );
    return {
      schemaVersion: version?.user_version ?? 0,
      periodDays: days.map((r) => ({
        date: r.date,
        flow: r.flow,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
      cycleTags: tags.map((r) => ({
        cycleStart: r.cycle_start,
        reason: r.reason,
        note: r.note,
        exclude: r.exclude === 1,
      })),
      settings: settings.filter((s) => !skipSettings.includes(s.key)),
      symptoms,
      intimacy,
      notes,
      ovulationTests,
      mucus,
      feelings,
    };
  },

  /**
   * Replaces all data with the snapshot in one transaction: everything is restored, or nothing
   * changes. Settings in `keepSettings` (device-only) keep their current values.
   */
  async replaceAll(db: Db, data: DbSnapshot, keepSettings: readonly string[] = []): Promise<void> {
    await runInTransaction(db, async (txn) => {
      await txn.runAsync('DELETE FROM period_day;');
      await txn.runAsync('DELETE FROM cycle_tag;');
      await txn.runAsync('DELETE FROM symptom;');
      await txn.runAsync('DELETE FROM intimacy;');
      await txn.runAsync('DELETE FROM note;');
      await txn.runAsync('DELETE FROM ovulation_test;');
      await txn.runAsync('DELETE FROM cervical_mucus;');
      await txn.runAsync('DELETE FROM feeling;');
      const placeholders = keepSettings.map(() => '?').join(', ');
      await txn.runAsync(
        keepSettings.length > 0
          ? `DELETE FROM setting WHERE key NOT IN (${placeholders});`
          : 'DELETE FROM setting;',
        [...keepSettings],
      );
      for (const d of data.periodDays) {
        await txn.runAsync(
          'INSERT INTO period_day (date, flow, created_at, updated_at) VALUES (?, ?, ?, ?);',
          [d.date, d.flow, d.createdAt, d.updatedAt],
        );
      }
      for (const t of data.cycleTags) {
        await txn.runAsync(
          'INSERT INTO cycle_tag (cycle_start, reason, note, exclude) VALUES (?, ?, ?, ?);',
          [t.cycleStart, t.reason, t.note, t.exclude ? 1 : 0],
        );
      }
      for (const s of data.symptoms) {
        await txn.runAsync('INSERT INTO symptom (date, type) VALUES (?, ?);', [s.date, s.type]);
      }
      for (const d of data.intimacy) {
        await txn.runAsync('INSERT INTO intimacy (date, protection) VALUES (?, ?);', [
          d.date,
          d.protection,
        ]);
      }
      for (const n of data.notes) {
        await txn.runAsync('INSERT INTO note (date, body) VALUES (?, ?);', [n.date, n.body]);
      }
      for (const t of data.ovulationTests) {
        await txn.runAsync('INSERT INTO ovulation_test (date, result) VALUES (?, ?);', [
          t.date,
          t.result,
        ]);
      }
      for (const m of data.mucus) {
        await txn.runAsync('INSERT INTO cervical_mucus (date, type) VALUES (?, ?);', [
          m.date,
          m.type,
        ]);
      }
      for (const f of data.feelings) {
        await txn.runAsync('INSERT INTO feeling (date, body) VALUES (?, ?);', [f.date, f.body]);
      }
      for (const s of data.settings) {
        if (keepSettings.includes(s.key)) continue;
        await txn.runAsync('INSERT INTO setting (key, value) VALUES (?, ?);', [s.key, s.value]);
      }
    });
  },
};
