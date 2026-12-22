import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { todayLocal } from '../../lib/date';
import { tapTarget } from './cycle-logic';

/**
 * Tapping a cycle reminder opens the place it talks about, also when the tap started the app.
 * With the app lock on, the screen opens underneath and shows only after unlocking.
 */
export function useReminderTaps(): void {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const id =
    response?.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER
      ? response.notification.request.identifier
      : null;

  useEffect(() => {
    if (id === null) return;
    const target = tapTarget(id);
    if (target === null) return;
    // Handled once: a later restart must not open the same screen again.
    try {
      Notifications.clearLastNotificationResponse();
    } catch {
      // Not in every installed version; opening the screen matters more.
    }
    if (target === 'log-today') {
      router.navigate({ pathname: '/log/[date]', params: { date: todayLocal() } });
    } else {
      router.navigate(target === 'calendar' ? '/calendar' : '/');
    }
  }, [id, router]);
}
