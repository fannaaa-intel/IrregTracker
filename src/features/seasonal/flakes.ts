// The snowfall's flakes (pure). A fixed, scattered-looking layout, the same on every launch, so
// the sky never "jumps" between renders and tests are stable.
import { spacing } from '@/theme/tokens';

export type Flake = {
  /** Left edge, as a fraction of the screen width. */
  x: number;
  /** Where in its fall it starts (0 top … 1 bottom), so the sky is already full on open. */
  phase: number;
  size: number;
  /** Whole laps per clock cycle: 1 is slow and far away, 3 is fast and close. */
  speed: 1 | 2 | 3;
  /** Side-to-side drift, in points. */
  sway: number;
  opacity: number;
  /** Big flakes are drawn as snowflake shapes, small ones as soft dots. */
  shape: 'dot' | 'star';
};

export const FLAKE_COUNT = 22;
/** One clock lap; a speed-1 flake takes this long to fall the whole screen. */
export const SNOW_CYCLE_MS = 30_000;

/** Repeatable 0–1 noise from an index and a salt (no Math.random, so it's deterministic). */
function noise(i: number, salt: number): number {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function makeFlakes(count: number = FLAKE_COUNT): Flake[] {
  return Array.from({ length: count }, (_, i) => {
    // Spread evenly across the width with a little jitter, so there are no clumps or gaps.
    const x = (i + 0.15 + noise(i, 1) * 0.7) / count;
    const depth = noise(i, 2);
    const speed: Flake['speed'] = depth < 0.45 ? 1 : depth < 0.8 ? 2 : 3;
    const star = speed === 3 && noise(i, 5) > 0.35;
    const size = star
      ? spacing.md + noise(i, 3) * spacing.xs
      : spacing.xs / 2 + speed * 1.5 + noise(i, 3) * 1.5;
    return {
      x,
      phase: noise(i, 4),
      size,
      speed,
      sway: spacing.sm + noise(i, 6) * spacing.lg,
      opacity: 0.35 + speed * 0.15 + noise(i, 7) * 0.1,
      shape: star ? 'star' : 'dot',
    };
  });
}
