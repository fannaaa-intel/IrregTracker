// Today's date and hour for screens, kept fresh. Calling todayLocal() while rendering is not
// enough: nothing re-renders when the day changes, so an app left open overnight would still show
// (and log to) yesterday.
import { useSyncExternalStore } from 'react';
import { AppState, type NativeEventSubscription } from 'react-native';

import { localHour, msUntilNextHour, todayLocal, type LocalDate } from './date';

const listeners = new Set<() => void>();
let appState: NativeEventSubscription | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Listeners re-read the clock; React only re-renders when the date or hour really changed. */
function tick(): void {
  if (timer !== null) clearTimeout(timer);
  timer = setTimeout(tick, msUntilNextHour());
  for (const listener of [...listeners]) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (appState === null) {
    // Timers sleep while the app is in the background, so check again when it returns.
    appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    timer = setTimeout(tick, msUntilNextHour());
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    appState?.remove();
    appState = null;
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
}

/** Today on the phone's calendar; updates at midnight and when the app comes back. */
export function useToday(): LocalDate {
  return useSyncExternalStore(subscribe, () => todayLocal());
}

/** The hour (0–23) on the phone's clock, for the greeting. */
export function useHour(): number {
  return useSyncExternalStore(subscribe, () => localHour());
}
