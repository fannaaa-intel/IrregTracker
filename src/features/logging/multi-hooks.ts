import { useRef, useState } from 'react';

import { useDb } from '../../db/DatabaseProvider';
import { notifyDbChange, useLiveQuery } from '../../db/live-query';
import { mucusRepo } from '../../db/repositories/mucus-repo';
import { periodDayRepo } from '../../db/repositories/period-day-repo';
import { symptomRepo } from '../../db/repositories/symptom-repo';
import type { LocalDate } from '../../lib/date';
import type { Flow } from '../../theme';
import { usePeriodDays } from '../cycles/hooks';
import type { Mucus } from '../fertility/mucus';
import { toggleSymptom, type Symptom } from '../symptoms/logic';
import { useSymptomEntries } from '../symptoms/hooks';
import { confirmLogged } from './hooks';
import {
  canSave,
  doneText,
  snapshotOf,
  type MultiChoice,
  type MultiKind,
  type Snapshot,
} from './multi';

export type LastChange = { id: number; text: string; snapshot: Snapshot };

/**
 * What to add to the selected calendar days, saving it in one transaction, and Undo for the
 * last save. Saving waits until today's data has loaded, so Undo always restores the truth.
 */
export function useMultiLog() {
  const db = useDb();
  const days = usePeriodDays();
  const symptoms = useSymptomEntries();
  const mucus = useLiveQuery((d) => mucusRepo.listAll(d));
  const [kind, setKind] = useState<MultiKind>('period');
  const [flow, setFlow] = useState<Flow>('medium');
  const [chosenSymptoms, setChosenSymptoms] = useState<readonly Symptom[]>([]);
  const [mucusType, setMucusType] = useState<Mucus>('egg-white');
  const [last, setLast] = useState<LastChange | null>(null);
  const nextId = useRef(1);

  const choice: MultiChoice =
    kind === 'period'
      ? { kind, flow }
      : kind === 'symptoms'
        ? { kind, symptoms: chosenSymptoms }
        : { kind, type: mucusType };
  const ready = days !== undefined && symptoms !== undefined && mucus !== undefined;

  const apply = async (dates: readonly LocalDate[]) => {
    if (choice.kind === 'period') {
      await periodDayRepo.upsertMany(
        db,
        dates.map((date) => ({ date, flow: choice.flow })),
      );
    } else if (choice.kind === 'symptoms') {
      await symptomRepo.addToDates(db, dates, choice.symptoms);
    } else {
      await mucusRepo.setMany(db, dates, choice.type);
    }
  };

  return {
    kind,
    setKind,
    flow,
    setFlow,
    symptoms: chosenSymptoms,
    toggleSymptom: (symptom: Symptom) =>
      setChosenSymptoms((current) => toggleSymptom(current, symptom)),
    mucusType,
    setMucusType,
    choice,
    canSave: (count: number) => ready && canSave(choice, count),
    last,
    /** Saves `dates` (oldest first). Resolves true when saved. */
    save: async (dates: readonly LocalDate[]): Promise<boolean> => {
      if (!ready || !canSave(choice, dates.length)) return false;
      const flows = new Map(days.map((day) => [day.date, day.flow]));
      const snapshot = snapshotOf(kind, dates, { flows, symptoms, mucus });
      await apply(dates);
      notifyDbChange();
      confirmLogged();
      setLast({ id: nextId.current++, text: doneText(choice, dates.length), snapshot });
      if (kind === 'symptoms') setChosenSymptoms([]);
      return true;
    },
    undo: async () => {
      if (last === null) return;
      const { snapshot } = last;
      setLast(null);
      if (snapshot.kind === 'period') await periodDayRepo.restoreMany(db, snapshot.days);
      else if (snapshot.kind === 'symptoms') await symptomRepo.restoreMany(db, snapshot.days);
      else await mucusRepo.restoreMany(db, snapshot.days);
      notifyDbChange();
    },
    dismissLast: () => setLast(null),
  };
}
