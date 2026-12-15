import {
  CONTENT_MAX_WIDTH,
  NARROW_SCREEN_WIDTH,
  SHORT_SCREEN_HEIGHT,
  TALL_SCREEN_HEIGHT,
  gutterFor,
  pageFrameFor,
  topSpaceFor,
} from './layout';
import { spacing } from './tokens';

describe('topSpaceFor', () => {
  it('keeps the compact space on short phones', () => {
    expect(topSpaceFor(568)).toBe(spacing.xl);
    expect(topSpaceFor(SHORT_SCREEN_HEIGHT - 1)).toBe(spacing.xl);
  });

  it('gives regular phones more room, starting exactly at the short boundary', () => {
    expect(topSpaceFor(SHORT_SCREEN_HEIGHT)).toBe(spacing.xxl + spacing.sm);
    expect(topSpaceFor(780)).toBe(spacing.xxl + spacing.sm);
    expect(topSpaceFor(TALL_SCREEN_HEIGHT - 1)).toBe(spacing.xxl + spacing.sm);
  });

  it('gives tall phones the most room, starting exactly at the tall boundary', () => {
    expect(topSpaceFor(TALL_SCREEN_HEIGHT)).toBe(spacing.xxxl);
    expect(topSpaceFor(932)).toBe(spacing.xxxl);
  });

  it('never shrinks as the screen gets taller', () => {
    let last = 0;
    for (let h = 400; h <= 1200; h += 10) {
      expect(topSpaceFor(h)).toBeGreaterThanOrEqual(last);
      last = topSpaceFor(h);
    }
  });
});

describe('gutterFor', () => {
  it('tightens the side margins only below the narrow boundary', () => {
    expect(gutterFor(320)).toBe(spacing.lg);
    expect(gutterFor(NARROW_SCREEN_WIDTH - 1)).toBe(spacing.lg);
    expect(gutterFor(NARROW_SCREEN_WIDTH)).toBe(spacing.xl);
    expect(gutterFor(430)).toBe(spacing.xl);
  });
});

describe('pageFrameFor', () => {
  it("centers the page at the max width with this phone's margins", () => {
    expect(pageFrameFor(1024)).toEqual({
      width: '100%',
      maxWidth: CONTENT_MAX_WIDTH,
      alignSelf: 'center',
      paddingHorizontal: spacing.xl,
    });
    expect(pageFrameFor(320).paddingHorizontal).toBe(spacing.lg);
  });
});
