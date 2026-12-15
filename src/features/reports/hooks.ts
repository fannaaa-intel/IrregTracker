import type { LocalDate } from '../../lib/date';
import { useCycleOverview, usePeriodDays } from '../cycles/hooks';
import { useFeelings } from '../feelings/hooks';
import { useNotes } from '../notes/hooks';
import { useSymptomEntries } from '../symptoms/hooks';
import { buildDoctorSummary, type DoctorSummary } from './doctor';

/** The doctor summary from her latest logs, or undefined while loading. */
export function useDoctorSummary(today: LocalDate): DoctorSummary | undefined {
  const overview = useCycleOverview(today);
  const days = usePeriodDays();
  const symptoms = useSymptomEntries();
  const notes = useNotes();
  const feelings = useFeelings();
  if (
    overview === undefined ||
    days === undefined ||
    symptoms === undefined ||
    notes === undefined ||
    feelings === undefined
  ) {
    return undefined;
  }
  return buildDoctorSummary({
    overview,
    firstLogged: days[0]?.date ?? null,
    symptoms,
    notes,
    feelings,
    today,
  });
}
