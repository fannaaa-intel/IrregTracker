import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { DatabaseProvider } from '../../db/DatabaseProvider';
import { runMigrations } from '../../db/migrations';
import { symptomRepo } from '../../db/repositories/symptom-repo';
import { hasNodeSqlite, openMemoryDb } from '../../db/test-utils/memory-db';
import { useDaySymptoms } from './hooks';

const DAY = '2026-03-04';
const describeSql = hasNodeSqlite ? describe : describe.skip;

describeSql('useDaySymptoms', () => {
  it('keeps both symptoms when two chips are tapped before the first save shows', async () => {
    const db = openMemoryDb();
    await runMigrations(db);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <DatabaseProvider db={db}>{children}</DatabaseProvider>
    );
    const { result, unmount } = await renderHook(() => useDaySymptoms(DAY), { wrapper });
    await waitFor(() => expect(result.current.symptoms).toEqual([]));

    const { toggle } = result.current; // both taps land on the same drawn screen
    await act(async () => {
      await Promise.all([toggle('cramps'), toggle('bloating')]);
    });
    expect((await symptomRepo.listAll(db)).map((e) => e.type)).toEqual(['bloating', 'cramps']);
    await unmount();
    await db.closeAsync();
  });
});
