// Keyframes for one shared clock (pure). The whole opening runs on a single native-driven value
// that counts milliseconds, so the app mounting underneath can't make it stutter: JS starts it
// once and never has to start the next step. The native driver ignores `easing` inside
// `interpolate`, so each curve is sampled into short straight pieces here.

export type Step = { delay: number; duration: number };
export type Ease = (t: number) => number;
export type Track = { inputRange: number[]; outputRange: number[]; extrapolate: 'clamp' };

/** Straight pieces per step: smooth at these sizes, still cheap. */
const SAMPLES = 10;

export const easeIn: Ease = (t) => t * t;
export const easeOut: Ease = (t) => 1 - (1 - t) ** 3;
/** The mirror of `easeIn`, so an in-then-out pair meets at the same speed. */
export const easeOutSoft: Ease = (t) => 1 - (1 - t) ** 2;
/** Goes slightly past the end, then settles: a small, springy pop. */
export const easeOutBack: Ease = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const easeInOut: Ease = (t) => (1 - Math.cos(t * Math.PI)) / 2;

/** Any value as a function of a step's progress (0 → 1). */
export function sample(step: Step, valueAt: (progress: number) => number): Track {
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => i / SAMPLES);
  return {
    inputRange: points.map((t) => step.delay + t * step.duration),
    outputRange: points.map(valueAt),
    extrapolate: 'clamp',
  };
}

/** Moves from one value to another during `step`; holds still before and after. */
export function tween(from: number, to: number, step: Step, ease: Ease = easeOut): Track {
  return sample(step, (t) => from + (to - from) * ease(t));
}

/** Passes softly through every value in turn within one step (squash and settle). */
export function through(values: number[], step: Step): Track {
  const last = values.length - 1;
  return sample(step, (t) => {
    const i = Math.min(Math.floor(t * last), last - 1);
    const from = values[i] ?? 0;
    const to = values[i + 1] ?? from;
    return from + (to - from) * easeInOut(t * last - i);
  });
}

/** Plays tracks one after another. Each must start when, or after, the one before it ends. */
export function join(...tracks: Track[]): Track {
  const inputRange: number[] = [];
  const outputRange: number[] = [];
  for (const track of tracks) {
    track.inputRange.forEach((at, i) => {
      const last = inputRange[inputRange.length - 1];
      if (last !== undefined && at <= last) return; // the shared moment is already there
      inputRange.push(at);
      outputRange.push(track.outputRange[i] ?? 0);
    });
  }
  return { inputRange, outputRange, extrapolate: 'clamp' };
}

/** The same track in degrees, for `rotate`. */
export function degrees(track: Track) {
  return { ...track, outputRange: track.outputRange.map((v) => `${v}deg`) };
}
