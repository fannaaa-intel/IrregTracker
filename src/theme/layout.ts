import { useWindowDimensions, type ViewStyle } from 'react-native';

import { spacing } from './tokens';

/** Window heights (pt) that split phones into short (e.g. iPhone SE), regular and tall. */
export const SHORT_SCREEN_HEIGHT = 700;
export const TALL_SCREEN_HEIGHT = 850;
/** Below this width (e.g. 320-pt phones) the side margins tighten so cards keep their room. */
export const NARROW_SCREEN_WIDTH = 360;
/** Pages stop growing here and sit centered, so tablets and unfolded phones read like a page. */
export const CONTENT_MAX_WIDTH = 560;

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

/** Side margin of a page: 24 on most phones, 16 on narrow ones. */
export function gutterFor(windowWidth: number): number {
  return windowWidth < NARROW_SCREEN_WIDTH ? spacing.lg : spacing.xl;
}

/** A page's content frame: side margins for this phone, centered at the max width. */
export function pageFrameFor(windowWidth: number): ViewStyle {
  return {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: gutterFor(windowWidth),
  };
}

export function usePageFrame(): ViewStyle {
  return pageFrameFor(useWindowDimensions().width);
}
