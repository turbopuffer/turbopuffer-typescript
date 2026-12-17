import { gzip } from 'pako';

// Level 1 is several times faster than the default (6) for only ~10% larger
// output, a better trade for large request bodies.
export default async function (data: string): Promise<Uint8Array> {
  return gzip(data, { level: 1 });
}
