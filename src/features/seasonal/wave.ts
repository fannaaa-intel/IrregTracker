// A smooth back-and-forth swing (pure). A single linear 0 → 1 clock, looped entirely on the native
// thread, is mapped through these points onto one sine period. Chaining "to 1, then to -1" in a
// sequence instead makes JS start every half-swing, so a busy JS thread shows as a hitch at each
// turnaround (Dec 16, 2026: the Home baubles stuttered).

/** Points per period. 24 straight segments are indistinguishable from a true sine at these sizes. */
const STEPS = 24;

/** 0 … 1, evenly spaced, for `interpolate`'s inputRange. */
export const WAVE_INPUT: number[] = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

/** One sine period scaled to ±`amplitude`, starting and ending at 0 (so the loop is seamless). */
export function waveOutput(amplitude: number): number[] {
  return WAVE_INPUT.map((t) => {
    const v = Math.sin(t * 2 * Math.PI) * amplitude;
    // Snap -0 and float dust (sin(π) ≈ 1e-16) to a clean 0.
    return Math.abs(v) < 1e-9 ? 0 : v;
  });
}

/** The same swing as rotation strings, e.g. ['0deg', '1.29deg', …]. */
export function waveDegrees(amplitude: number): string[] {
  return waveOutput(amplitude).map((v) => `${v}deg`);
}
