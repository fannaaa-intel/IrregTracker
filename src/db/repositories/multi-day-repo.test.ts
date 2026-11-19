import type { Mucus } from '../../features/fertility/mucus';
import { snapshotOf } from '../../features/logging/multi';
import { runMigrations } from '../migrations';
import { hasNodeSqlite, openMemoryDb } from '../test-utils/memory-db';
import type { Db } from '../types';
import { mucusRepo } from './mucus-repo';
import { periodDayRepo } from './period-day-repo';
import { symptomRepo } from './symptom-repo';

// Made-up dates that only exercise the SQL for logging several days at once, and Undo.
const describeSql = hasNodeSqlite ? describe : describe.skip;
const DAYS = ['2026-03-04', '2026-03-05', '2026-03-06'];

describeSql('logging several days, and undo', () => {
  let db: Db;

  beforeEach(async () => {
    db = openMemoryDb();
    await runMigrations(db);
  });

  afterEach(async () => {
    await db.closeAsync();
  });

  it('adds symptoms to every day without removing what was there', async () => {
    await symptomRepo.setForDate(db, DAYS[0], ['acne']);
    await symptomRepo.addToDates(db, DAYS, ['cramps', 'acne']);
    expect(await symptomRepo.listAll(db)).toEqual([
      { date: DAYS[0], type: 'acne' },
      { date: DAYS[0], type: 'cramps' },
      { date: DAYS[1], type: 'acne' },
      { date: DAYS[1], type: 'cramps' },
      { date: DAYS[2], type: 'acne' },
      { date: DAYS[2], type: 'cramps' },
    ]);
  });

  it('undo puts symptoms back exactly as they were', async () => {
    await symptomRepo.setForDate(db, DAYS[0], ['acne']);
    const before = snapshotOf('symptoms', DAYS, {
      flows: new Map(),
      symptoms: await symptomRepo.listAll(db),
      mucus: [],
    });
    await symptomRepo.addToDates(db, DAYS, ['cramps']);
    if (before.kind !== 'symptoms') throw new Error('expected symptoms');
    await symptomRepo.restoreMany(db, before.days);
    expect(await symptomRepo.listAll(db)).toEqual([{ date: DAYS[0], type: 'acne' }]);
  });

  it('sets discharge on every day, and undo restores or clears each one', async () => {
    await mucusRepo.set(db, DAYS[1], 'creamy');
    const before = snapshotOf('discharge', DAYS, {
      flows: new Map(),
      symptoms: [],
      mucus: await mucusRepo.listAll(db),
    });
    await mucusRepo.setMany(db, DAYS, 'egg-white');
    expect((await mucusRepo.listAll(db)).map((e) => e.type)).toEqual([
      'egg-white',
      'egg-white',
      'egg-white',
    ]);
    if (before.kind !== 'discharge') throw new Error('expected discharge');
    await mucusRepo.restoreMany(db, before.days);
    expect(await mucusRepo.listAll(db)).toEqual([{ date: DAYS[1], type: 'creamy' }]);
  });

  it('undo puts period days back: changed flows return, new days go away', async () => {
    await periodDayRepo.upsert(db, { date: DAYS[0], flow: 'heavy' });
    const flows = new Map((await periodDayRepo.listAll(db)).map((d) => [d.date, d.flow]));
    const before = snapshotOf('period', DAYS, { flows, symptoms: [], mucus: [] });
    await periodDayRepo.upsertMany(
      db,
      DAYS.map((date) => ({ date, flow: 'light' as const })),
    );
    if (before.kind !== 'period') throw new Error('expected period');
    await periodDayRepo.restoreMany(db, before.days);
    expect((await periodDayRepo.listAll(db)).map((d) => [d.date, d.flow])).toEqual([
      [DAYS[0], 'heavy'],
    ]);
  });

  it('changes nothing when one day in the batch is rejected', async () => {
    await mucusRepo.set(db, DAYS[0], 'dry');
    await expect(
      mucusRepo.restoreMany(db, [
        { date: DAYS[0], type: 'watery' },
        { date: DAYS[1], type: 'cloudy' as Mucus },
      ]),
    ).rejects.toThrow();
    expect(await mucusRepo.listAll(db)).toEqual([{ date: DAYS[0], type: 'dry' }]);
  });
});
