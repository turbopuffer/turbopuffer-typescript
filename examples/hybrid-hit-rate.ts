import type { ID, NamespaceMultiQueryResponse } from '@turbopuffer/turbopuffer';

export type Judgment = Pick<NamespaceMultiQueryResponse, 'results'> & { expected: ID };
type Hits = [boolean, boolean];

function checkId(id: ID) {
  if (typeof id !== 'string' && !Number.isSafeInteger(id)) throw new Error('Use strings or safe integer IDs');
}

// Compare prefixes of the same retrieval. A shared document can fill a slot on both lists.
export function hits({ expected, results }: Judgment): Hits {
  checkId(expected);
  if (!Array.isArray(results) || results.length !== 2) {
    throw new Error('Expected ANN and BM25 rows in that order. Omit rerank_by.');
  }
  const positions = results.map(({ rows }) => {
    if (!Array.isArray(rows)) throw new Error('Missing ranked rows');
    const prefix = rows.slice(0, 3);
    for (const row of prefix) checkId(row.id);
    return prefix.findIndex((row) => row.id === expected);
  });
  const ann = positions[0]!;
  const text = positions[1]!;
  return [ann >= 0 || text === 0, ann === 0 || text >= 0];
}

// Paired percentile bootstrap. Resample whole queries so both strategies see exactly the same draws.
export function estimate({ pairs }: { pairs: Hits[] }) {
  if (!Array.isArray(pairs) || !pairs.length || pairs.length > 16000) {
    throw new Error('Use 1 to 16000 independent labeled queries');
  }
  let annHeavy = 0;
  let textHeavy = 0;
  const differences = pairs.map((pair) => {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some((hit) => typeof hit !== 'boolean')) {
      throw new Error('Expected a pair of boolean hits per query');
    }
    annHeavy += Number(pair[0]);
    textHeavy += Number(pair[1]);
    return Number(pair[0]) - Number(pair[1]);
  });

  const queries = pairs.length;
  let seed = 42; // Fixed seed so the comparison can be reproduced.
  const draws = Array.from({ length: 10000 }, () => {
    let sum = 0;
    for (let i = 0; i < queries; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      sum += differences[Math.floor((seed / 2 ** 32) * queries)]!;
    }
    return sum / queries;
  }).sort((a, b) => a - b);

  const delta = (annHeavy - textHeavy) / queries;
  return { queries, annHeavy, textHeavy, delta, interval95: [draws[249]!, draws[9749]!] };
}
