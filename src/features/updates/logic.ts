/**
 * When the app may look for an app update, and what to say about it (pure, no React, no clock).
 * CLAUDE.md §1.1 exception: checking for and downloading app code is the only network use.
 *   - automatically only 8:00 PM – 11:59 PM on the phone's clock, while the app is open
 *   - at most once per CHECK_EVERY_MS
 *   - any time from Settings → Check for updates
 */

/** Hours on the phone's own clock; `toHour` is exclusive (24 = midnight). */
export const UPDATE_WINDOW = { fromHour: 20, toHour: 24 } as const;
export const CHECK_EVERY_MS = 30 * 60 * 1000;

export type UpdateStatus =
  'idle' | 'unavailable' | 'checking' | 'downloading' | 'ready' | 'latest' | 'error';

/** The phone notification for a downloaded update. */
export const UPDATE_NOTE_ID = 'app-update';
export const WHATS_NEW_MAX = 80;

const field = (value: unknown, key: string): unknown =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>)[key] : undefined;

/**
 * What the new version brings: `extra.whatsNew` in app.json, which travels inside the update's own
 * manifest, so reading it needs no extra request. Null when missing or too long to show whole.
 */
export function whatsNewFrom(manifest: unknown): string | null {
  const config = field(field(manifest, 'extra'), 'expoClient');
  const text = field(field(config, 'extra'), 'whatsNew');
  if (typeof text !== 'string') return null;
  const clean = text.trim().replace(/\.$/, '');
  return clean === '' || clean.length > WHATS_NEW_MAX ? null : clean;
}

/** The note's text. It can show on a lock screen, so `whatsNew` stays neutral (CLAUDE.md §1.6). */
export function updateNoteText(whatsNew: string | null): { title: string; body: string } {
  return {
    title: "Hey, there's a new update",
    body: whatsNew === null ? 'Tap to update.' : `Featuring ${whatsNew}. Tap to update.`,
  };
}

/** `hour` is 0–23 on the phone's clock. */
export function inUpdateWindow(hour: number): boolean {
  return hour >= UPDATE_WINDOW.fromHour && hour < UPDATE_WINDOW.toHour;
}

type AutoCheckInput = {
  hour: number;
  nowMs: number;
  lastCheckMs: number | null;
  status: UpdateStatus;
};

/** An automatic check is allowed: inside the window, not busy or done, not checked recently. */
export function shouldAutoCheck({ hour, nowMs, lastCheckMs, status }: AutoCheckInput): boolean {
  if (status === 'checking' || status === 'downloading' || status === 'ready') return false;
  if (status === 'unavailable') return false;
  if (!inUpdateWindow(hour)) return false;
  return lastCheckMs === null || nowMs - lastCheckMs >= CHECK_EVERY_MS;
}

/** Subtitle of the Settings row. `installed` = false in dev builds, where updates are off. */
export function updateStatusText(
  status: UpdateStatus,
  version: string,
  installed: boolean,
): string {
  if (!installed || status === 'unavailable')
    return `Version ${version}. Updates work in the installed app`;
  switch (status) {
    case 'checking':
      return 'Checking…';
    case 'downloading':
      return 'Downloading the new version…';
    case 'ready':
      return 'New version ready. Tap to restart';
    case 'latest':
      return `Version ${version}. You have the latest version`;
    case 'error':
      return `Version ${version}. Couldn't check. Try again when you're online`;
    case 'idle':
      return `Version ${version}`;
  }
}
