import { MARK_DROPS } from './mark';
import { exitDuration, OPENING, OPENING_NAME } from './timeline';
import type { Step } from './track';

const ends = ({ delay, duration }: Step) => delay + duration;
const { hold, end, drops, letters, ripples, ...single } = OPENING;
const steps: Step[] = [...Object.values(single), ...drops, ...letters, ...ripples];

describe('the opening timeline', () => {
  it('keeps every single motion at 250 ms or less (CLAUDE.md §6.7)', () => {
    for (const step of steps) {
      expect(step.duration).toBeGreaterThan(0);
      expect(step.duration).toBeLessThanOrEqual(250);
    }
  });

  it('finishes every motion before the app appears', () => {
    for (const step of steps) expect(ends(step)).toBeLessThanOrEqual(end);
  });

  it('tells its story in order: gather, hop, fall, splash, ring, tagline', () => {
    expect(ends(OPENING.lift)).toBeLessThanOrEqual(OPENING.fall.delay);
    expect(ends(OPENING.gather)).toBeLessThan(OPENING.fall.delay);
    expect(ends(OPENING.fall)).toBe(OPENING.land.delay);
    expect(drops[0]?.delay).toBeGreaterThan(OPENING.land.delay);
    expect(OPENING.tagline.delay).toBeGreaterThan(letters.at(-1)?.delay ?? 0);
  });

  it('has a step for every drop and every letter', () => {
    expect(drops).toHaveLength(MARK_DROPS.length);
    expect(letters).toHaveLength(OPENING_NAME.length);
  });

  it('stays short: under 2 s from splash to app', () => {
    expect(hold + end + exitDuration(false)).toBeLessThan(2000);
  });

  it('with Reduce motion: just a quick fade', () => {
    expect(exitDuration(true)).toBeLessThanOrEqual(150);
  });
});
