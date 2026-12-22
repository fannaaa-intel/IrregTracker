// Notification updates run one at a time. Each one cancels what's scheduled and then schedules a
// fresh plan; if two overlapped, the older one could finish last and leave outdated reminders.
let last: Promise<unknown> = Promise.resolve();

/** Runs `task` after every earlier one has finished, whether those worked or failed. */
export function inOrder<T>(task: () => Promise<T>): Promise<T> {
  const next = last.then(task);
  last = next.catch(() => undefined);
  return next;
}
