import { render } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';

import { getUpdateStatus, restartIntoUpdate } from './app-update';
import { UpdateNoteTaps } from './components/UpdateNoteTaps';
import { UPDATE_NOTE_ID } from './logic';
import { showUpdateNote } from './update-note';

jest.mock('expo-notifications', () => ({
  DEFAULT_ACTION_IDENTIFIER: 'default',
  AndroidImportance: { DEFAULT: 3 },
  useLastNotificationResponse: jest.fn(),
  clearLastNotificationResponse: jest.fn(),
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  dismissNotificationAsync: jest.fn(async () => undefined),
}));
jest.mock('./app-update', () => ({
  getUpdateStatus: jest.fn(),
  restartIntoUpdate: jest.fn(),
}));

const allow = (granted: boolean) =>
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValue({ granted } as Notifications.NotificationPermissionsStatus);
const tapped = (identifier: string) =>
  jest.mocked(Notifications.useLastNotificationResponse).mockReturnValue({
    actionIdentifier: 'default',
    notification: { request: { identifier } },
  } as unknown as Notifications.NotificationResponse);

beforeEach(() => jest.clearAllMocks());

describe('showUpdateNote', () => {
  it('posts one note that says what is new', async () => {
    allow(true);
    await showUpdateNote('a calmer calendar');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: UPDATE_NOTE_ID,
        content: {
          title: "Hey, there's a new update",
          body: 'Featuring a calmer calendar. Tap to update.',
        },
      }),
    );
  });

  it('stays quiet, and never asks, when notifications are off', async () => {
    allow(false);
    await showUpdateNote('a calmer calendar');
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });
});

describe('tapping the note', () => {
  it('restarts into the downloaded version, once', async () => {
    jest.mocked(getUpdateStatus).mockReturnValue('ready');
    tapped(UPDATE_NOTE_ID);
    const view = await render(<UpdateNoteTaps />);
    await view.rerender(<UpdateNoteTaps />);
    expect(restartIntoUpdate).toHaveBeenCalledTimes(1);
    expect(Notifications.clearLastNotificationResponse).toHaveBeenCalledTimes(1);
  });

  it('does not restart again when opening the app already loaded it', async () => {
    jest.mocked(getUpdateStatus).mockReturnValue('idle');
    tapped(UPDATE_NOTE_ID);
    await render(<UpdateNoteTaps />);
    expect(restartIntoUpdate).not.toHaveBeenCalled();
    expect(Notifications.clearLastNotificationResponse).toHaveBeenCalledTimes(1);
  });

  it('leaves other notifications alone', async () => {
    jest.mocked(getUpdateStatus).mockReturnValue('ready');
    tapped('kind-note-2026-03-01');
    await render(<UpdateNoteTaps />);
    expect(restartIntoUpdate).not.toHaveBeenCalled();
    expect(Notifications.clearLastNotificationResponse).not.toHaveBeenCalled();
  });
});
