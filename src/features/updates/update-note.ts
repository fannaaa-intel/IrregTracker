/**
 * "There's a new update" as a phone notification. Posted by the app itself once an update has
 * downloaded: local only, no push server, no push token, no extra network (CLAUDE.md §1.1), and
 * neutral text (§1.6). It never asks for permission; without it, the in-app banner is enough.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { inOrder } from '../reminders/queue';
import { configureNotifications, notificationsAllowed } from '../reminders/scheduler';
import { UPDATE_NOTE_ID, updateNoteText } from './logic';

const CHANNEL_ID = 'app-updates';

/** Shows the note now. It stays in the tray until she taps it or the new version runs. */
export function showUpdateNote(whatsNew: string | null): Promise<void> {
  return inOrder(async () => {
    await configureNotifications();
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'App updates',
        description: 'When a new version is ready',
        importance: AndroidImportance.DEFAULT,
      });
    }
    if (!(await notificationsAllowed())) return;
    await Notifications.scheduleNotificationAsync({
      identifier: UPDATE_NOTE_ID,
      content: updateNoteText(whatsNew),
      trigger: { channelId: CHANNEL_ID },
    });
  });
}

/** Takes the note away, e.g. because the new version is already running. */
export function clearUpdateNote(): Promise<void> {
  return inOrder(() => Notifications.dismissNotificationAsync(UPDATE_NOTE_ID));
}
