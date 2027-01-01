#!/usr/bin/env -S npm run tsn -T
import Turbopuffer, {
  type ID,
  type Namespace,
  type NamespaceMultiQueryResponse,
} from '@turbopuffer/turbopuffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { estimate, hits, type Judgment } from './hybrid-hit-rate';

// Which four slots cover more labeled targets before reranking, 3 ANN + 1 BM25 or 1 ANN + 3 BM25?
// yarn tsn -T examples/hybrid-budget.ts                 # offline fixture
// yarn tsn -T examples/hybrid-budget.ts judgments.json  # [{ expected, results }, ...]
//
// For your own judgments, call retrieve with your namespace once per independent
// held-out query and a known relevant ID. Save the returned objects as a JSON array. Calling a
// real namespace incurs normal API usage. This demo uses the SDK with an in-memory transport.

export async function retrieve(ns: Namespace, query: string, embedding: number[], expected: ID) {
  const { results } = await ns.multiQuery({
    queries: [
      { rank_by: ['vector', 'ANN', embedding], top_k: 3 },
      { rank_by: ['text', 'BM25', query], top_k: 3 },
    ],
  });
  return { expected, results };
}

export async function example(): Promise<Judgment[]> {
  const fixtures: Array<[string, number[], ID, ID[], ID[]]> = [
    ['refund policy', [0.1, 0.2], 'a', ['x', 'a', 'y'], ['y', 'x']],
    ['tracking', [0.2, 0.4], 'b', ['y', 'x'], ['x', 'y', 'b']],
    ['gift cards', [0.4, 0.1], 'c', ['c', 'x'], ['c']],
    ['missing items', [0.7, 0.2], 'd', ['x', 'y', 'd'], ['x']],
    ['sizing', [0.2, 0.7], 'e', ['x'], []],
  ];
  const judgments: Judgment[] = [];
  for (const [query, embedding, expected, ann, text] of fixtures) {
    const reply: NamespaceMultiQueryResponse = {
      billing: { billable_logical_bytes_queried: 0, billable_logical_bytes_returned: 0 },
      performance: {
        approx_namespace_size: 7,
        cache_hit_ratio: 1,
        cache_temperature: 'hot',
        exhaustive_search_count: 0,
        query_execution_ms: 0,
        server_total_ms: 0,
      },
      results: [ann, text].map((ids) => ({ rows: ids.map((id) => ({ id })) })),
    };
    const client = new Turbopuffer({
      apiKey: 'offline',
      baseURL: 'https://fixture.invalid',
      region: null,
      telemetry: false,
      logLevel: 'off',
      fetch: async () => Response.json(reply),
    });
    judgments.push(await retrieve(client.namespace('articles'), query, embedding, expected));
  }
  return judgments;
}

async function main() {
  const args = process.argv.slice(2);
  const save = args[0] === '--save';
  if (save ? !args[1] || args.length > 3 : args.length > 1) {
    throw new Error('Usage: hybrid-budget.ts [--save NEW_FILE] [judgments.json]');
  }
  const source = args[save ? 2 : 0];
  const data: Judgment[] = source === undefined ? await example() : JSON.parse(readFileSync(source, 'utf8'));
  if (!Array.isArray(data) || !data.length || data.length > 16000) {
    throw new Error('Use 1 to 16000 independent labeled queries');
  }
  const pairs = data.map(hits);
  if (save) writeFileSync(args[1]!, JSON.stringify({ pairs }), { flag: 'wx', mode: 0o600 });
  else console.log(JSON.stringify(estimate({ pairs })));
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

// Sample counts are 3 and 2 hits out of 5. Delta is ANN-heavy minus text-heavy hit rate.
// The approximate interval describes sampling uncertainty. Five synthetic queries cannot pick a winner.
// This measures prefix coverage. Changing top_k on a live ANN query can change its ranking.
//
// For large evaluations you can run the 10,000 resamples outside the request process.
// Bash or Zsh, Node 24.24+ on 24.x or 26.15.1+ on 26.x, npm 11. Stop on any error.
// Use a new private folder on persistent local disk. Only boolean pairs go into the job.
// Keep the printed directory path. For saved judgments, append their path to the yarn command.
//   work=$(mktemp -d "$HOME/hybrid.XXXXXXXX") && echo "$work"
//   yarn tsn -T examples/hybrid-budget.ts --save "$work/pairs.json"
//   cp examples/hybrid-hit-rate.ts "$work/estimate.mts" && cd "$work"
// Review the function before downloading First Worker and creating a local SQLite queue.
//   npx --workspaces=false --ignore-scripts @primitivesystemsdev/first-worker@0.88.0 \
//     --init --from './estimate.mts#estimate'
//   node first-job/worker.mjs request budget-1 < pairs.json
// After a lost reply, return to this same directory. Check instead of submitting again.
//   node first-job/worker.mjs confirm budget-1 < pairs.json
// Stop on conflict even at exit 0. Only for pending with no active worker, run once.
//   node first-job/worker.mjs work-checked budget-1 < pairs.json
// Confirm again. Once succeeded, read the saved result without rerunning the queries or bootstrap.
//   node first-job/worker.mjs result-checked budget-1 < pairs.json
