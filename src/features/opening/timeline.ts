// The opening animation's timing (pure, so DESIGN.md §6 limits are tested). Every single motion is
// 250 ms or less; they overlap, so the whole thing plays as one short scene (under 2 s).
// Starts from the exact native splash frame (the mark, 160 dp, centred), then:
//   gather – the ring's drops swirl into the middle and become one drop
//   lift   – that drop hops up
//   fall   – and falls back
//   land   – it splashes: ripples spread, droplets fly out, soft blobs bloom in the corners
//   drops  – the ring grows back out of the splash, drop by drop, small to full
//   settle – the finished ring gives one small bounce
//   name   – the app name rises letter by letter, then the promise under it
//   exit   – you pass through the ring into the app
import { motion } from '../../theme/tokens';
import { MARK_DROPS } from './mark';
import type { Step } from './track';

export const OPENING_NAME = 'Cycle Tracker';
export const OPENING_TAGLINE = 'A calm place for your cycle';

const LAND_AT = 480;
const DROP_GAP = 70;
const LETTER_GAP = 22;

const step = (delay: number, duration: number = motion.sheet): Step => ({ delay, duration });

const drops = MARK_DROPS.map((_, i) => step(LAND_AT + 20 + i * DROP_GAP));
const ringDone = LAND_AT + 20 + (MARK_DROPS.length - 1) * DROP_GAP + motion.sheet;
const tagline = step(1180);

export const OPENING = {
  /** A beat on the splash frame, so the hand-off is never cut short. */
  hold: 60,
  theme: step(0, 200),
  gather: step(0, 200),
  form: step(90, 150),
  lift: step(130, 200),
  fall: step(330, LAND_AT - 330),
  land: step(LAND_AT, 140),
  ripples: [step(LAND_AT), step(LAND_AT + 110)],
  splash: step(LAND_AT),
  splashFade: step(LAND_AT + 180, 200),
  bloom: step(LAND_AT),
  drops,
  settle: step(ringDone - 60, 240),
  letters: [...OPENING_NAME].map((_, i) => step(740 + i * LETTER_GAP, 220)),
  tagline,
  /** Everything is in place; a short, still moment before the app appears. */
  end: tagline.delay + tagline.duration + 220,
} as const;

/** Fading into the app. With Reduce motion nothing moves: just a quick cross-fade. */
export function exitDuration(reduceMotion: boolean): number {
  return reduceMotion ? motion.press : motion.sheet;
}
