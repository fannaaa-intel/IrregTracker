import { twinklePhases, WAVE_INPUT, waveBetween, waveDegrees, waveOutput } from './wave';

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

  it('moves a twinkle between dim and bright, starting halfway', () => {
    const out = waveBetween(0.3, 1);
    expect(out[0]).toBeCloseTo(0.65);
    expect(out[out.length - 1]).toBeCloseTo(0.65);
    expect(Math.max(...out)).toBeCloseTo(1);
    expect(Math.min(...out)).toBeCloseTo(0.3);
  });

  it('gives every light its own beat', () => {
    const phases = twinklePhases(8);
    expect(new Set(phases.map((p) => p.toFixed(3))).size).toBe(8);
    for (const p of phases) {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(1);
    }
    // Neighbours are well apart, so the tree never blinks in a row.
    for (let i = 1; i < phases.length; i++) {
      const gap = Math.abs(phases[i] - phases[i - 1]);
      expect(Math.min(gap, 1 - gap)).toBeGreaterThan(0.2);
    }
  });
});
