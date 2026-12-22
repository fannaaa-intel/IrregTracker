import { render } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';

import { todayLocal } from '../../../lib/date';
import { ReminderTaps } from './ReminderTaps';

const mockNavigate = jest.fn();
const mockRouter = { navigate: mockNavigate };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('expo-notifications', () => ({
  DEFAULT_ACTION_IDENTIFIER: 'default',
  useLastNotificationResponse: jest.fn(),
  clearLastNotificationResponse: jest.fn(),
}));

const tapped = (identifier: string | null) =>
  jest.mocked(Notifications.useLastNotificationResponse).mockReturnValue(
    identifier === null
      ? null
      : ({
          actionIdentifier: 'default',
          notification: { request: { identifier } },
        } as unknown as Notifications.NotificationResponse),
  );

describe('ReminderTaps', () => {
  beforeEach(() => jest.clearAllMocks());

  it("opens today's editor once, even for a reminder from an earlier day", async () => {
    tapped('cycle-reminder-period-check-2026-03-01');
    const view = await render(<ReminderTaps />);
    await view.rerender(<ReminderTaps />);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: '/log/[date]',
      params: { date: todayLocal() },
    });
    expect(Notifications.clearLastNotificationResponse).toHaveBeenCalledTimes(1);
  });

  it('still opens the screen when the installed app cannot clear the tap', async () => {
    jest.mocked(Notifications.clearLastNotificationResponse).mockImplementationOnce(() => {
      throw new Error('unavailable');
    });
    tapped('cycle-reminder-period-end-check-2026-03-01');
    await render(<ReminderTaps />);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it('opens the calendar for a late check-in, where a missed start can be logged', async () => {
    tapped('cycle-reminder-late-check-2026-03-01');
    await render(<ReminderTaps />);
    expect(mockNavigate).toHaveBeenCalledWith('/calendar');
  });

  it.each([null, 'kind-note-2026-03-01'])('does nothing for %s', async (id) => {
    tapped(id);
    await render(<ReminderTaps />);
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
