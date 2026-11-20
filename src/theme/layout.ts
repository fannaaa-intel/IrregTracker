import { useWindowDimensions } from 'react-native';

import { spacing } from './tokens';

/** Window heights (pt) that split phones into short (e.g. iPhone SE), regular and tall. */
export const SHORT_SCREEN_HEIGHT = 700;
export const TALL_SCREEN_HEIGHT = 850;

/**
 * Breathing room between the status bar and a tab screen's first line. Taller phones get more
 * air; short phones keep the old 24 so the ring and log button still fit above the fold.
 */
export function topSpaceFor(windowHeight: number): number {
  if (windowHeight < SHORT_SCREEN_HEIGHT) return spacing.xl;
  if (windowHeight < TALL_SCREEN_HEIGHT) return spacing.xxl + spacing.sm;
  return spacing.xxxl;
}

export function useTopSpace(): number {
  return topSpaceFor(useWindowDimensions().height);
}
