import { iqr, median, range, stdev, weightedQuantile } from './stats';

describe('median', () => {
  it('takes the middle value of an odd-length list', () => {
    expect(median([31, 28, 35])).toBe(31);
  });

  it('averages the two middle values of an even-length list', () => {
    expect(median([28, 30, 33, 29])).toBe(29.5);
  });

  it('does not reorder the input', () => {
    const lengths = [35, 28, 31];
    median(lengths);
    expect(lengths).toEqual([35, 28, 31]);
  });
});

describe('iqr', () => {
  it('uses interpolated quartiles', () => {
    // Q1 = 2.75, Q3 = 6.25 for 1..8
    expect(iqr([1, 2, 3, 4, 5, 6, 7, 8])).toBeCloseTo(3.5);
  });

  it('is 0 when every value is the same', () => {
    expect(iqr([28, 28, 28, 28])).toBe(0);
  });
});

describe('range', () => {
  it('is max minus min', () => {
    expect(range([30, 24, 41, 33])).toBe(17);
    expect(range([29])).toBe(0);
  });
});

describe('stdev', () => {
  it('is the sample standard deviation', () => {
    // Population stdev of this classic list is 2; sample stdev is sqrt(32 / 7).
    expect(stdev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(Math.sqrt(32 / 7));
  });

  it('is 0 for a single value or identical values', () => {
    expect(stdev([28])).toBe(0);
    expect(stdev([30, 30, 30])).toBe(0);
  });
});

describe('weightedQuantile', () => {
  it('is the median with equal weights', () => {
    expect(weightedQuantile([31, 28, 35], [1, 1, 1], 0.5)).toBe(31);
    expect(weightedQuantile([28, 30, 33, 29], [2, 2, 2, 2], 0.5)).toBe(29.5);
  });

  it('leans toward heavier values', () => {
    expect(weightedQuantile([28, 34], [3, 1], 0.5)).toBeLessThan(31);
  });

  it('stays inside the smallest and largest value', () => {
    expect(weightedQuantile([28, 34], [1, 1], 0)).toBe(28);
    expect(weightedQuantile([28, 34], [1, 1], 1)).toBe(34);
    expect(weightedQuantile([30], [1], 0.8)).toBe(30);
  });

  it('needs values, and one weight each', () => {
    expect(() => weightedQuantile([], [], 0.5)).toThrow(RangeError);
    expect(() => weightedQuantile([28], [], 0.5)).toThrow(RangeError);
  });
});

describe('empty input', () => {
  it.each([
    ['median', median],
    ['iqr', iqr],
    ['range', range],
    ['stdev', stdev],
  ])('%s throws', (_name, fn) => {
    expect(() => fn([])).toThrow(RangeError);
  });
});
