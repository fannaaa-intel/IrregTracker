// Logging several days at once from the calendar (her feedback, Nov 19, 2026). Pure.
// One familiar flow: select days, choose what to add (period flow, symptoms or discharge), save.
// Every save can be undone: `snapshotOf` keeps what those days held before.
import type { LocalDate } from '../../lib/date';
import type { Flow } from '../../theme';
import { mucusLabel, type Mucus, type MucusEntry } from '../fertility/mucus';
import { symptomList, type Symptom } from '../symptoms/logic';
import { flowLabel } from './logic';

export type MultiKind = 'period' | 'symptoms' | 'discharge';
export const MULTI_KINDS: readonly MultiKind[] = ['period', 'symptoms', 'discharge'];

export const multiKindLabel: Record<MultiKind, string> = {
  period: 'Period',
  symptoms: 'Symptoms',
  discharge: 'Discharge',
};

export type MultiChoice =
  | { kind: 'period'; flow: Flow }
  | { kind: 'symptoms'; symptoms: readonly Symptom[] }
  | { kind: 'discharge'; type: Mucus };

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

/** Heading of the bar before any day is picked. */
export const selectPrompt: Record<MultiKind, string> = {
  period: 'Select the days you had your period',
  symptoms: 'Select the days to add symptoms to',
  discharge: 'Select the days to log discharge on',
};

/** One line under the kind switch: what saving will do to days already logged. */
export const kindHint: Record<MultiKind, string> = {
  period: 'Sets the flow on every selected day.',
  symptoms: "Adds to what's already logged on those days. Nothing is removed.",
  discharge: 'Sets the discharge on every selected day. Pick the wettest or most stretchy type.',
};

export function canSave(choice: MultiChoice, count: number): boolean {
  if (count === 0) return false;
  return choice.kind !== 'symptoms' || choice.symptoms.length > 0;
}

export function saveLabel(choice: MultiChoice, count: number): string {
  if (count === 0) return 'Save';
  return choice.kind === 'symptoms' ? `Add to ${days(count)}` : `Save ${days(count)}`;
}

/** The short confirmation in the undo bar. */
export function doneText(choice: MultiChoice, count: number): string {
  switch (choice.kind) {
    case 'period':
      return `Logged ${days(count)}, ${flowLabel[choice.flow].toLowerCase()} flow.`;
    case 'symptoms': {
      const what = symptomList(choice.symptoms);
      return `Added ${what} to ${days(count)}.`;
    }
    case 'discharge':
      return `Logged ${mucusLabel[choice.type].toLowerCase()} discharge on ${days(count)}.`;
  }
}

/** What the selected days held before a save, so Undo can put it back exactly. */
export type Snapshot =
  | { kind: 'period'; days: { date: LocalDate; flow: Flow | null }[] }
  | { kind: 'symptoms'; days: { date: LocalDate; types: Symptom[] }[] }
  | { kind: 'discharge'; days: { date: LocalDate; type: Mucus | null }[] };

export function snapshotOf(
  kind: MultiKind,
  dates: readonly LocalDate[],
  current: {
    flows: ReadonlyMap<LocalDate, Flow>;
    symptoms: readonly { date: LocalDate; type: Symptom }[];
    mucus: readonly MucusEntry[];
  },
): Snapshot {
  switch (kind) {
    case 'period':
      return { kind, days: dates.map((date) => ({ date, flow: current.flows.get(date) ?? null })) };
    case 'symptoms':
      return {
        kind,
        days: dates.map((date) => ({
          date,
          types: current.symptoms.filter((e) => e.date === date).map((e) => e.type),
        })),
      };
    case 'discharge':
      return {
        kind,
        days: dates.map((date) => ({
          date,
          type: current.mucus.find((e) => e.date === date)?.type ?? null,
        })),
      };
  }
}
