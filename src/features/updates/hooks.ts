import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { localHour, nowMs } from '@/lib/date';

import {
  checkForAppUpdate,
  getUpdateStatus,
  lastUpdateCheck,
  restartIntoUpdate,
  updatesAvailable,
} from './app-update';
import { shouldAutoCheck, UPDATE_NOTE_ID } from './logic';
import { clearUpdateNote } from './update-note';

/**
 * Mounted once in the root layout. When the app opens or comes back to the front between 8 PM and
 * 12 AM, quietly checks for an app update (at most every 30 minutes). Does nothing in dev builds.
 */
export function useAutoUpdateCheck(): void {
  useEffect(() => {
    if (!updatesAvailable()) return;
    const maybeCheck = () => {
      const allowed = shouldAutoCheck({
        hour: localHour(),
        nowMs: nowMs(),
        lastCheckMs: lastUpdateCheck(),
        status: getUpdateStatus(),
      });
      if (allowed) void checkForAppUpdate();
    };
    maybeCheck();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') maybeCheck();
    });
    return () => sub.remove();
  }, []);
}

/**
 * Recovery: while the app can't open its storage, check for a fixed version right away, outside
 * the 8 PM – 12 AM window. A downloaded update also loads by itself on the next launch.
 */
export function useRecoveryUpdateCheck(active: boolean): void {
  useEffect(() => {
    if (active && updatesAvailable() && getUpdateStatus() === 'idle') void checkForAppUpdate();
  }, [active]);
}

/**
 * Tapping the update note restarts into the downloaded version. If the app was closed, opening
 * it has already loaded that version, so there is nothing left to do. Any note still in the tray
 * when the app starts is out of date for the same reason, and is taken away.
 */
export function useUpdateNoteTaps(): void {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    clearUpdateNote().catch(() => undefined); // nothing to take away
  }, []);

  useEffect(() => {
    if (response?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    if (response.notification.request.identifier !== UPDATE_NOTE_ID) return;
    // Handled once: the restarted app must not see the same tap again.
    try {
      Notifications.clearLastNotificationResponse();
    } catch {
      // Not in every installed version; updating matters more.
    }
    if (getUpdateStatus() === 'ready') restartIntoUpdate();
  }, [response]);
}
