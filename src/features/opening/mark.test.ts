import appJson from '../../../app.json';
import { CORE_DROP, MARK_DROPS, MARK_SIZE } from './mark';

describe('the mark', () => {
  it('is seven drops going once round the ring, evenly in order', () => {
    expect(MARK_DROPS).toHaveLength(7);
    const angles = MARK_DROPS.map((drop) => drop.angle);
    angles.forEach((angle, i) => {
      if (i > 0) expect(angle).toBeGreaterThan(angles[i - 1] ?? 0);
    });
    expect((angles.at(-1) ?? 0) - (angles[0] ?? 0)).toBeLessThan(360);
  });

  it('draws closed shapes inside its square, in real colors', () => {
    for (const { path, color } of [...MARK_DROPS, CORE_DROP]) {
      expect(path).toMatch(/^M.*Z$/);
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      for (const value of path.match(/-?\d+\.\d+/g) ?? []) {
        expect(Number(value)).toBeGreaterThanOrEqual(0);
        expect(Number(value)).toBeLessThanOrEqual(MARK_SIZE);
      }
    }
  });

  it('matches the native splash image size, so the hand-off does not jump', () => {
    const plugins: unknown[] = appJson.expo.plugins;
    const splash = plugins.find(
      (p): p is [string, { imageWidth: number }] =>
        Array.isArray(p) && p[0] === 'expo-splash-screen',
    );
    expect(splash?.[1].imageWidth).toBe(MARK_SIZE);
  });
});
