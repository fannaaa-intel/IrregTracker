import { holds, lengthWindow, MAX_CYCLES, WINDOW_SHARE } from './window';

describe('lengthWindow', () => {
  it('keeps regular cycles tight: at least 2 days each way from 4 cycles on', () => {
    expect(lengthWindow([28, 28, 28, 28])).toEqual({ center: 28, spread: 2 });
  });

  it('stays at least 3 days each way with only 3 cycles', () => {
    expect(lengthWindow([28, 28, 28])).toEqual({ center: 28, spread: 3 });
  });

  it('leans toward recent cycles when the length is changing', () => {
    const shorter = [28, 28, 28, 34, 34, 34]; // newest first: now 28
    const longer = [...shorter].reverse(); // now 34
    expect(lengthWindow(shorter).center).toBeLessThan(31);
    expect(lengthWindow(longer).center).toBeGreaterThan(31);
  });

  it('holds most of her own past cycles when they vary', () => {
    const lengths = [32, 40, 33, 36, 29, 34, 38, 31];
    const window = lengthWindow(lengths);
    const inside = lengths.filter((length) => holds(window, length)).length;
    expect(inside / lengths.length).toBeGreaterThanOrEqual(WINDOW_SHARE - 0.1);
  });

  it('is not stretched by one odd cycle among many', () => {
    expect(lengthWindow([28, 28, 60, 28, 28, 28, 28, 28, 28, 28]).spread).toBe(2);
  });

  it(`ignores cycles before the last ${MAX_CYCLES}`, () => {
    const recent = Array.from({ length: MAX_CYCLES }, () => 28);
    expect(lengthWindow([...recent, 90, 90])).toEqual(lengthWindow(recent));
  });

  it('counts both edges as inside (boundary)', () => {
    const window = { center: 28, spread: 2 };
    expect([25, 26, 30, 31].map((length) => holds(window, length))).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });
});
