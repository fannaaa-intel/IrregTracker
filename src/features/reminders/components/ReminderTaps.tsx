import { useReminderTaps } from '../tap-hooks';

/** Mounted once in the root layout, next to the navigator. Renders nothing. */
export function ReminderTaps() {
  useReminderTaps();
  return null;
}
