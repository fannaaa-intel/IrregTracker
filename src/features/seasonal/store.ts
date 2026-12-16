// Holiday look state. The on/off choice is a display preference (not health data), kept in
// SecureStore like the appearance choice so it can be read before the first frame (no flash).
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { AppState, type NativeEventSubscription } from 'react-native';

import { todayLocal } from '@/lib/date';

import { isHolidaySeason } from './logic';

const KEY = 'holidayLook';

let enabled = true;
let inSeason = isHolidaySeason(todayLocal());
let appState: NativeEventSubscription | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of [...listeners]) listener();
}

/** Re-checks the date, e.g. when the app returns on Jan 5 after a night in the background. */
function refreshSeason(): void {
  const next = isHolidaySeason(todayLocal());
  if (next === inSeason) return;
  inSeason = next;
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (appState === null) {
    appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshSeason();
    });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && appState !== null) {
      appState.remove();
      appState = null;
    }
  };
}

/** Called once at module load of the root layout, before anything renders. */
export function loadHolidayLook(): void {
  try {
    enabled = SecureStore.getItem(KEY) !== 'off';
  } catch {
    enabled = true;
  }
  inSeason = isHolidaySeason(todayLocal());
}

export function setHolidayLook(next: boolean): void {
  enabled = next;
  try {
    if (next) SecureStore.deleteItemAsync(KEY).catch(() => undefined);
    else SecureStore.setItem(KEY, 'off');
  } catch {
    // Not saved: it still switches now and falls back to "on" next launch.
  }
  emit();
}

/** True during Dec 1 – Jan 4 (whether or not the look is switched on). */
export function useHolidaySeason(): boolean {
  return useSyncExternalStore(subscribe, () => inSeason);
}

/** The switch in Settings. */
export function useHolidayLookEnabled(): boolean {
  return useSyncExternalStore(subscribe, () => enabled);
}

/** True when the festive look should show right now. */
export function useHolidayLook(): boolean {
  return useSyncExternalStore(subscribe, () => enabled && inSeason);
}
