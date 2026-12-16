import { useColorScheme } from 'react-native';

import { useHolidayLook } from '../features/seasonal/store';
import { festiveDarkColors, festiveLightColors } from './festive';
import { darkColors, lightColors, type Colors } from './tokens';

export * from './tokens';
export { festiveDarkColors, festiveLightColors } from './festive';

/** The live palette: light or dark, in the holiday look from Dec 1 – Jan 4 unless switched off. */
export function useThemeColors(): Colors {
  const dark = useColorScheme() === 'dark';
  if (useHolidayLook()) return dark ? festiveDarkColors : festiveLightColors;
  return dark ? darkColors : lightColors;
}

export { useReduceMotion } from './motion';
export {
  CONTENT_MAX_WIDTH,
  NARROW_SCREEN_WIDTH,
  SHORT_SCREEN_HEIGHT,
  TALL_SCREEN_HEIGHT,
  gutterFor,
  pageFrameFor,
  topSpaceFor,
  usePageFrame,
  useTopSpace,
} from './layout';
