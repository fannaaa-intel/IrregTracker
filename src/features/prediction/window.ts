// How long the current cycle will likely last, from her own past cycle lengths (PLAN.md §6). Pure.
// The formula was chosen by backtesting on made-up histories: compared with a plain median ± half
// the IQR, windows for irregular cycles hold the real start much more often, and follow a cycle
// length that is slowly changing.
import { weightedQuantile } from '../../lib/stats';

/** Only her most recent counted cycles are used. */
export const MAX_CYCLES = 12;
/** A cycle this many cycles ago counts half as much as the latest one. */
export const RECENCY_HALF_LIFE = 6;
/** The window reaches far enough to hold this share of her own past cycles. */
export const WINDOW_SHARE = 0.8;
const FEW_CYCLES = 4;
const MIN_SPREAD = 2;
/** With fewer than FEW_CYCLES cycles there's little to go on, so the window stays wider. */
const MIN_SPREAD_FEW = 3;

/** The cycle likely lasts center − spread … center + spread days (both inclusive). */
export type LengthWindow = { center: number; spread: number };

/** `lengths` newest first; needs at least one. */
export function lengthWindow(lengths: readonly number[]): LengthWindow {
  const recent = lengths.slice(0, MAX_CYCLES);
  const weights = recent.map((_, age) => 2 ** (-age / RECENCY_HALF_LIFE));
  const center = Math.round(weightedQuantile(recent, weights, 0.5));
  const distances = recent.map((length) => Math.abs(length - center));
  const spread = Math.ceil(weightedQuantile(distances, weights, WINDOW_SHARE));
  return {
    center,
    spread: Math.max(spread, recent.length >= FEW_CYCLES ? MIN_SPREAD : MIN_SPREAD_FEW),
  };
}

export function holds({ center, spread }: LengthWindow, length: number): boolean {
  return Math.abs(length - center) <= spread;
}
