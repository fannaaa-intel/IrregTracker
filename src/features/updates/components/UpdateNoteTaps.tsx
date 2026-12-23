import { useUpdateNoteTaps } from '../hooks';

/** Mounted once in the root layout, also when storage failed to open. Renders nothing. */
export function UpdateNoteTaps() {
  useUpdateNoteTaps();
  return null;
}
