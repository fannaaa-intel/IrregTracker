import { FLAKE_COUNT, makeFlakes } from './flakes';

describe('makeFlakes', () => {
  const flakes = makeFlakes();

  it('makes the same sky every time', () => {
    expect(makeFlakes()).toEqual(flakes);
    expect(flakes).toHaveLength(FLAKE_COUNT);
  });

  it('keeps every flake on screen and inside its loop', () => {
    for (const f of flakes) {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x).toBeLessThan(1);
      expect(f.phase).toBeGreaterThanOrEqual(0);
      expect(f.phase).toBeLessThan(1);
      // Whole-number speeds keep the loop seamless when the clock wraps.
      expect(Number.isInteger(f.speed)).toBe(true);
      expect(f.opacity).toBeGreaterThan(0);
      expect(f.opacity).toBeLessThanOrEqual(1);
    }
  });

  it('spreads flakes across the width without clumping', () => {
    const xs = flakes.map((f) => f.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
  });

  it('mixes soft dots with a few snowflake shapes, and near flakes fall faster', () => {
    const stars = flakes.filter((f) => f.shape === 'star');
    expect(stars.length).toBeGreaterThan(0);
    expect(stars.length).toBeLessThan(flakes.length / 2);
    for (const s of stars) expect(s.speed).toBe(3);
  });
});
