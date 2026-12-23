import { degrees, easeIn, easeOutBack, join, through, tween } from './track';

const step = { delay: 100, duration: 200 };

describe('tween', () => {
  it('starts and ends exactly on its values, at the right times', () => {
    const t = tween(5, 9, step);
    expect(t.inputRange[0]).toBe(100);
    expect(t.inputRange.at(-1)).toBeCloseTo(300);
    expect(t.outputRange[0]).toBeCloseTo(5);
    expect(t.outputRange.at(-1)).toBeCloseTo(9);
    expect(t.extrapolate).toBe('clamp');
  });

  it('overshoots a little with easeOutBack, then settles', () => {
    const { outputRange } = tween(0, 1, step, easeOutBack);
    expect(Math.max(...outputRange)).toBeGreaterThan(1.02);
    expect(Math.max(...outputRange)).toBeLessThan(1.15);
    expect(outputRange.at(-1)).toBeCloseTo(1);
  });
});

describe('through', () => {
  it('begins at the first value and rests on the last', () => {
    const { outputRange } = through([1, 1.1, 0.9, 1], step);
    expect(outputRange[0]).toBeCloseTo(1);
    expect(outputRange.at(-1)).toBeCloseTo(1);
    expect(Math.min(...outputRange)).toBeLessThan(0.95);
  });
});

describe('join', () => {
  it('keeps time moving forward when one track starts as the other ends', () => {
    const joined = join(tween(0, 1, step, easeIn), tween(1, 0, { delay: 300, duration: 50 }));
    joined.inputRange.forEach((at, i) => {
      if (i > 0) expect(at).toBeGreaterThan(joined.inputRange[i - 1] ?? 0);
    });
    expect(joined.inputRange).toHaveLength(joined.outputRange.length);
    expect(joined.outputRange.at(-1)).toBeCloseTo(0);
  });
});

it('degrees keeps the times and labels the values', () => {
  const turned = degrees(tween(0, 90, step));
  expect(turned.outputRange[0]).toBe('0deg');
  expect(turned.outputRange.at(-1)).toBe('90deg');
});
