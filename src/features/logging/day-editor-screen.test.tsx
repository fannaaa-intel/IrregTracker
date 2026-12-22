import { act, fireEvent, render, screen } from '@testing-library/react-native';

import DayEditorScreen from '../../app/log/[date]';
import { DatabaseProvider } from '../../db/DatabaseProvider';
import { runMigrations } from '../../db/migrations';
import { noteRepo } from '../../db/repositories/note-repo';
import { symptomRepo } from '../../db/repositories/symptom-repo';
import { hasNodeSqlite, openMemoryDb } from '../../db/test-utils/memory-db';
import type { Db } from '../../db/types';

let mockDate = '2026-03-03';
jest.mock('expo-router', () => ({
  Redirect: () => null,
  useRouter: () => ({ canGoBack: () => true, back: jest.fn() }),
  useLocalSearchParams: () => ({ date: mockDate }),
}));

const describeSql = hasNodeSqlite ? describe : describe.skip;

describeSql('Day editor screen', () => {
  let db: Db;
  const page = () => (
    <DatabaseProvider db={db}>
      <DayEditorScreen />
    </DatabaseProvider>
  );

  beforeEach(async () => {
    mockDate = '2026-03-03';
    db = openMemoryDb();
    await runMigrations(db);
  });
  afterEach(async () => {
    await screen.unmount();
    await db.closeAsync();
  });

  // Tapping a reminder while another day is open reuses this screen with a new date.
  it("keeps each day's note on its own day when the date changes", async () => {
    await noteRepo.set(db, '2026-03-09', 'ninth');
    await render(page());
    await fireEvent.changeText(await screen.findByLabelText('Note for this day'), 'third');

    mockDate = '2026-03-09';
    await screen.rerender(page());
    expect(await screen.findByDisplayValue('ninth')).toBeTruthy();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000)); // past the typing delay
    });
    expect(await noteRepo.listAll(db)).toEqual([
      { date: '2026-03-03', body: 'third' },
      { date: '2026-03-09', body: 'ninth' },
    ]);
  });

  it('says so when a tap could not be saved', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest.spyOn(symptomRepo, 'toggle').mockRejectedValueOnce(new Error('disk full'));
    await render(page());
    await fireEvent.press(await screen.findByLabelText('Cramps'));
    expect(await screen.findByText("That didn't save. Please try again.")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Cramps'));
    expect(await screen.findByText('Saved')).toBeTruthy();
    expect(screen.queryByText("That didn't save. Please try again.")).toBeNull();
  });
});
