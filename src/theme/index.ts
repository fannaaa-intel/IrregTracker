import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type Colors } from './tokens';

export * from './tokens';

export function useThemeColors(): Colors {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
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
