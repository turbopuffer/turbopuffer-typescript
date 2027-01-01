import { example } from './hybrid-budget';
import { estimate, hits } from './hybrid-hit-rate';

test('runs the SDK against the offline transport', async () => {
  expect((await example()).map(hits)).toEqual([
    [true, false],
    [false, true],
    [true, true],
    [true, false],
    [false, false],
  ]);
});

test('checks rank prefixes and preserves the ID type', () => {
  const results = [
    { rows: [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }] },
    { rows: [{ id: 0 }, { id: '2' }] },
  ];
  expect(hits({ expected: 0, results })).toEqual([true, true]);
  expect(hits({ expected: 2, results })).toEqual([true, false]);
  expect(hits({ expected: '2', results })).toEqual([false, true]);
  expect(hits({ expected: 3, results })).toEqual([false, false]);
});

test('rejects combined or unranked responses and imprecise labels', () => {
  expect(() => hits({ expected: 'a', results: [{ rows: [] }] })).toThrow(/rerank_by/);
  expect(() => hits({ expected: 'a', results: [{}, {}] })).toThrow(/ranked rows/);
  expect(() => hits({ expected: 2 ** 53, results: [] })).toThrow(/safe integer/);
});

test('resamples whole pairs, even when the absolute hit rate varies', () => {
  const tied = estimate({
    pairs: [
      [true, true],
      [false, false],
    ],
  });
  expect(tied).toEqual({ queries: 2, annHeavy: 1, textHeavy: 1, delta: 0, interval95: [0, 0] });
  expect(estimate({ pairs: [[false, true]] }).delta).toBe(-1);
  expect(() => estimate({ pairs: [] })).toThrow(/independent/);
});
