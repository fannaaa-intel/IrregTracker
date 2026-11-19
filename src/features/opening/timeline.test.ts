import appJson from '../../../app.json';
import { openingTimeline, SPLASH_IMAGE_SIZE } from './timeline';

describe('openingTimeline', () => {
  const full = openingTimeline(false);

  it('keeps every animation at 250 ms or less (CLAUDE.md §6.7)', () => {
    const steps = [full.bloom, full.ring, full.window, full.name, full.tagline];
    for (const step of [...steps, full.exit]) {
      expect(step.duration).toBeGreaterThan(0);
      expect(step.duration).toBeLessThanOrEqual(250);
    }
  });

  it('fades out after the tagline, with no row of dots that could look swipeable', () => {
    expect(full).not.toHaveProperty('dots');
    expect(full.exit.delay).toBeGreaterThanOrEqual(full.tagline.delay + full.tagline.duration);
    expect(full.total).toBe(full.hold + full.exit.delay + full.exit.duration);
  });

  it('draws the ring before its window arc, and the name before the tagline', () => {
    expect(full.window.delay).toBeGreaterThan(full.ring.delay);
    expect(full.tagline.delay).toBeGreaterThan(full.name.delay);
  });

  it('ends every motion before the exit starts', () => {
    const steps = [full.bloom, full.ring, full.window, full.name, full.tagline];
    for (const step of steps) {
      expect(step.delay + step.duration).toBeLessThanOrEqual(full.exit.delay);
    }
  });

  it('stays short: about a breath, under 1.5 s from splash to app', () => {
    expect(full.total).toBeLessThan(1500);
  });

  it('with Reduce motion: no ring, just a quick fade', () => {
    const reduced = openingTimeline(true);
    expect(reduced.ring.duration).toBe(0);
    expect(reduced.bloom.duration).toBe(0);
    expect(reduced.name.duration).toBe(0);
    expect(reduced.total).toBeLessThanOrEqual(150);
  });

  it('matches the native splash image size, so the hand-off does not jump', () => {
    const plugins: unknown[] = appJson.expo.plugins;
    const splash = plugins.find(
      (p): p is [string, { imageWidth: number }] =>
        Array.isArray(p) && p[0] === 'expo-splash-screen',
    );
    expect(splash?.[1].imageWidth).toBe(SPLASH_IMAGE_SIZE);
  });
});
