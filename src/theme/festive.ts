// Holiday look palettes (Dec 1 – Jan 4, DESIGN.md §8). Same tokens as the everyday pink theme, so
// every screen picks them up through useThemeColors(). Text pairs meet WCAG AA (tokens.test.ts).
import type { Colors } from './tokens';

/** "Snowy morning": warm snow white, cranberry, pine and gold. */
export const festiveLightColors: Colors = {
  bg: '#FBF7F2',
  surface: '#FFFFFF',
  surfaceTint: '#F8E3E5',
  border: '#ECDDD5',
  cardEdge: '#F3E9E2',
  text: '#2F2628',
  textMuted: '#6B5F61',
  primary: '#B02A40', // cranberry
  onPrimary: '#FFFFFF',
  primaryDeep: '#8A1E32',
  petal: '#D85A6F',
  blush: '#F2C9CF',
  notice: '#8A5A1F',
  noticeBg: '#FBEFDF',
  calm: '#24654A',
  fertile: '#DCEFE4',
  pine: '#2E7A57',
  gold: '#D4A03E',
  snow: '#BCCAD5', // soft blue-grey, so flakes still show on the snow-white background
};

/** "Winter night": deep evergreen, with soft cranberry and candle gold. */
export const festiveDarkColors: Colors = {
  bg: '#0E1814',
  surface: '#16231E',
  surfaceTint: '#24362E',
  border: '#293B33',
  cardEdge: '#293B33',
  text: '#F4EFE8',
  textMuted: '#AEBAB3',
  primary: '#F2949F',
  onPrimary: '#0E1814',
  primaryDeep: '#F8C1C8',
  petal: '#D8687B',
  blush: '#4D2C35',
  notice: '#E8BB7C',
  noticeBg: '#2D2617',
  calm: '#8ECBA9',
  fertile: '#22463A',
  pine: '#3F8566',
  gold: '#E3BC6A',
  snow: '#E9EFF3',
};
