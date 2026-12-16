import { WAVE_INPUT, waveDegrees, waveOutput } from './wave';

describe('wave', () => {
  it('spans one clock lap from 0 to 1 in even steps', () => {
    expect(WAVE_INPUT[0]).toBe(0);
    expect(WAVE_INPUT[WAVE_INPUT.length - 1]).toBe(1);
    for (let i = 1; i < WAVE_INPUT.length; i++) {
      expect(WAVE_INPUT[i]).toBeGreaterThan(WAVE_INPUT[i - 1]);
    }
  });

  it('starts and ends at rest, so the loop has no jump', () => {
    const out = waveOutput(5);
    expect(out).toHaveLength(WAVE_INPUT.length);
    expect(out[0]).toBe(0);
    expect(out[out.length - 1]).toBe(0);
  });

  it('reaches exactly ±amplitude at the quarter points', () => {
    const out = waveOutput(5);
    const quarter = (WAVE_INPUT.length - 1) / 4;
    expect(out[quarter]).toBeCloseTo(5);
    expect(out[quarter * 3]).toBeCloseTo(-5);
    expect(Math.max(...out)).toBeCloseTo(5);
    expect(Math.min(...out)).toBeCloseTo(-5);
  });

  it('formats rotation strings', () => {
    const deg = waveDegrees(2);
    expect(deg[0]).toBe('0deg');
    expect(deg[deg.length - 1]).toBe('0deg');
    for (const d of deg) expect(d).toMatch(/^-?[\d.e-]+deg$/);
  });
});
