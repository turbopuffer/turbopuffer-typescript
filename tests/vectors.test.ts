import Turbopuffer, { decodeVector, encodeVector, type WriteParams } from '@turbopuffer/turbopuffer';
import { encodeWriteBody } from '@turbopuffer/turbopuffer/internal/custom/vectors';

const BASE_URL = 'http://localhost:5000';

const WRITE_OK_BODY = {
  billing: { billable_logical_bytes_written: 0, billable_logical_bytes_returned: 0 },
  message: 'OK',
  rows_affected: 1,
  status: 'OK',
};

/** A client whose requests are captured instead of sent. */
function capturingClient() {
  const requests: { url: string; body: any }[] = [];
  const fetch = async (url: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
    requests.push({ url: String(url), body: JSON.parse(init.body as string) });
    return new Response(JSON.stringify(WRITE_OK_BODY), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  const client = new Turbopuffer({ baseURL: BASE_URL, apiKey: 'tpuf_A1...', fetch, compression: false });
  return { client, requests };
}

/** Converts a number to IEEE 754 half precision bits (for exactly representable, normal values). */
function f16Bits(value: number): number {
  const view = new DataView(new ArrayBuffer(4));
  view.setFloat32(0, value);
  const bits = view.getUint32(0);
  const sign = (bits >>> 16) & 0x8000;
  const exponent = (bits >>> 23) & 0xff;
  const fraction = bits & 0x7fffff;
  if (exponent === 0) return sign;
  if (exponent === 0xff) return sign | 0x7c00 | (fraction ? 0x200 : 0);
  return sign | ((exponent - 127 + 15) << 10) | (fraction >>> 13);
}

function b64(bytes: number[]): string {
  return Buffer.from(bytes).toString('base64');
}

describe('encodeVector', () => {
  test('known values', () => {
    expect(encodeVector([0.5, -1.25, 3.0])).toEqual('AAAAPwAAoL8AAEBA');
    expect(encodeVector([1.0])).toEqual('AACAPw==');
    expect(encodeVector([1.0, 2.0])).toEqual('AACAPwAAAEA=');
    expect(encodeVector(new Float32Array([0.5, -1.25, 3.0]))).toEqual('AAAAPwAAoL8AAEBA');
    expect(encodeVector(new Float64Array([1.0, 2.0]))).toEqual('AACAPwAAAEA=');
    expect(encodeVector(new Int8Array([1, 2]))).toEqual('AACAPwAAAEA=');
  });

  test('Float32Array subarray with an offset', () => {
    const backing = new Float32Array([9, 0.5, -1.25, 3.0, 9]);
    const sub = backing.subarray(1, 4);
    expect(sub.byteOffset).toEqual(4);
    expect(encodeVector(sub)).toEqual('AAAAPwAAoL8AAEBA');
  });

  test('works without Buffer', () => {
    const buffer = (globalThis as any).Buffer;
    try {
      (globalThis as any).Buffer = undefined;
      expect(encodeVector([0.5, -1.25, 3.0])).toEqual('AAAAPwAAoL8AAEBA');
      expect(encodeVector(new Float32Array([9, 1.0, 9]).subarray(1, 2))).toEqual('AACAPw==');
    } finally {
      (globalThis as any).Buffer = buffer;
    }
  });
});

describe('decodeVector', () => {
  test('f32 round trip', () => {
    const vector = [0.5, -1.25, 3.0, 1e-8, -123456.75];
    expect(Array.from(decodeVector(encodeVector(vector)))).toEqual(Array.from(Float32Array.from(vector)));
    expect(Array.from(decodeVector('AAAAPwAAoL8AAEBA', 'f32'))).toEqual([0.5, -1.25, 3.0]);
    expect(Array.from(decodeVector(''))).toEqual([]);
  });

  test('f16', () => {
    const values = [0, 1, -2, 0.5, 65504, -0.333251953125];
    const bytes = values.flatMap((v) => {
      const bits = f16Bits(v);
      return [bits & 0xff, bits >> 8];
    });
    expect(Array.from(decodeVector(b64(bytes), 'f16'))).toEqual(values);
    // 0x0001 is the smallest subnormal, 2^-24.
    expect(Array.from(decodeVector(b64([0x01, 0x00]), 'f16'))).toEqual([2 ** -24]);
    // 0x7c00 is +Infinity, 0xfc00 is -Infinity, 0x7e00 is NaN.
    const special = Array.from(decodeVector(b64([0x00, 0x7c, 0x00, 0xfc, 0x00, 0x7e]), 'f16'));
    expect(special.slice(0, 2)).toEqual([Infinity, -Infinity]);
    expect(special[2]).toBeNaN();
  });

  test('i8', () => {
    expect(Array.from(decodeVector(b64([5, 0xf4, 100, 0x80, 0x7f]), 'i8'))).toEqual([5, -12, 100, -128, 127]);
  });

  test('arrays of numbers', () => {
    const decoded = decodeVector([0.5, -1.25]);
    expect(decoded).toBeInstanceOf(Float32Array);
    expect(Array.from(decoded)).toEqual([0.5, -1.25]);
  });

  test('rejects a length that is not a multiple of the width', () => {
    expect(() => decodeVector('AACAPw==', 'f16')).not.toThrow();
    expect(() => decodeVector(b64([1, 2, 3]), 'f32')).toThrow(/multiple of 4/);
    expect(() => decodeVector(b64([1, 2, 3]), 'f16')).toThrow(/multiple of 2/);
  });
});

describe('encodeWriteBody', () => {
  const schema = {
    image: { type: '[2]f16', ann: true },
    image2: { type: '[2]f32', ann: { distance_metric: 'cosine_distance' } },
    ignored: { type: '[2]f32', ann: false },
    nulled: { type: '[2]f32', ann: null },
    tags: { type: '[][2]f32', ann: true },
    title: 'string',
  };

  test('rows', () => {
    const body = {
      upsert_rows: [
        {
          id: 1,
          vector: [1.0, 2.0],
          image: [5, -12, 100],
          image2: new Float32Array([1.0, 2.0]),
          ignored: [1.0, 2.0],
          nulled: [1.0, 2.0],
          tags: [[1.0, 2.0]],
          title: 'Overnight oats',
        },
        { id: 2, vector: [], image: null },
        { id: 3, vector: 'AACAPwAAAEA=' },
        { id: 4, vector: new Float32Array([]) },
      ],
      schema,
    };
    expect(encodeWriteBody(body)).toEqual({
      upsert_rows: [
        {
          id: 1,
          vector: 'AACAPwAAAEA=',
          image: 'AACgQAAAQMEAAMhC',
          image2: 'AACAPwAAAEA=',
          ignored: [1.0, 2.0],
          nulled: [1.0, 2.0],
          tags: [[1.0, 2.0]],
          title: 'Overnight oats',
        },
        { id: 2, vector: [], image: null },
        { id: 3, vector: 'AACAPwAAAEA=' },
        { id: 4, vector: [] },
      ],
      schema,
    });
  });

  test('without a schema only encodes vector', () => {
    const body = { upsert_rows: [{ id: 1, vector: [1.0], image: [1.0] }] };
    expect(encodeWriteBody(body)).toEqual({ upsert_rows: [{ id: 1, vector: 'AACAPw==', image: [1.0] }] });
  });

  test('patches are not encoded, but typed arrays become plain arrays', () => {
    const body = {
      patch_rows: [{ id: 1, vector: new Float32Array([1.0, 2.0]), image: [1.0], other: 'x' }],
      patch_columns: { id: [1, 2], vector: [[1.0], new Float32Array([1.5])], image: [[1.0], null] },
      schema: { image: { type: '[1]f32', ann: true } },
    };
    const encoded = encodeWriteBody(body) as any;
    expect(encoded).toEqual({
      patch_rows: [{ id: 1, vector: [1.0, 2.0], image: [1.0], other: 'x' }],
      patch_columns: { id: [1, 2], vector: [[1.0], [1.5]], image: [[1.0], null] },
      schema: { image: { type: '[1]f32', ann: true } },
    });
    expect(Array.isArray(encoded.patch_rows[0].vector)).toBe(true);
    expect(body.patch_rows[0]!.vector).toBeInstanceOf(Float32Array);
  });

  test('patches without typed arrays are left as they are', () => {
    const body = { patch_rows: [{ id: 1, vector: [1.0] }], patch_columns: { id: [1], vector: [[1.0]] } };
    expect(encodeWriteBody(body)).toBe(body);
  });

  test('columns', () => {
    const body = {
      upsert_columns: {
        id: [1, 2, 3],
        vector: [[1.0, 2.0], 'AACAPwAAAEA=', []],
        image: [[5, -12, 100], null, [1.0]],
        ignored: [[1.0], [2.0], [3.0]],
        tags: [[[1.0, 2.0]], [], []],
      },
      schema,
    };
    expect(encodeWriteBody(body)).toEqual({
      upsert_columns: {
        id: [1, 2, 3],
        vector: ['AACAPwAAAEA=', 'AACAPwAAAEA=', []],
        image: ['AACgQAAAQMEAAMhC', null, 'AACAPw=='],
        ignored: [[1.0], [2.0], [3.0]],
        tags: [[[1.0, 2.0]], [], []],
      },
      schema,
    });
  });

  test('a flat vector column is left as numbers', () => {
    const body = { upsert_columns: { id: [1, 2], vector: [1.0, 2.0, 3.0, 4.0] } };
    expect(encodeWriteBody(body)).toBe(body);
  });

  test('does not mutate its input', () => {
    const row = { id: 1, vector: [1.0, 2.0] };
    const untouched = { id: 2, vector: 'AACAPw==' };
    const rows = [row, untouched];
    const columns = { id: [1], vector: [[1.0]] };
    const body = { upsert_rows: rows, upsert_columns: columns };
    const snapshot = JSON.parse(JSON.stringify(body));

    const encoded = encodeWriteBody(body) as any;

    expect(body).toEqual(snapshot);
    expect(body.upsert_rows).toBe(rows);
    expect(rows[0]).toBe(row);
    expect(row.vector).toEqual([1.0, 2.0]);
    expect(columns.vector).toEqual([[1.0]]);
    expect(encoded).not.toBe(body);
    expect(encoded.upsert_rows).not.toBe(rows);
    expect(encoded.upsert_rows[1]).toBe(untouched);
  });

  test('is idempotent', () => {
    const body = {
      upsert_rows: [{ id: 1, vector: [1.0, 2.0], image: new Float32Array([1.0]) }],
      upsert_columns: { id: [1], vector: [[1.0]] },
      schema: { image: { type: '[1]f32', ann: true } },
    };
    const once = encodeWriteBody(body);
    const twice = encodeWriteBody(once);
    expect(twice).toBe(once);
    expect(twice).toEqual(once);
  });
});

describe('write', () => {
  test('sends vectors as base64', async () => {
    const { client, requests } = capturingClient();
    const vector = new Float32Array([0.5, -1.25, 3.0]);
    const params: WriteParams = {
      upsert_rows: [{ id: 1, vector }],
      upsert_columns: { id: [2], vector: [new Float32Array([1.0])] },
      patch_rows: [{ id: 3, vector: new Float32Array([1.0, 2.0]) }],
    };
    await client.namespace('test').write(params);

    expect(requests).toHaveLength(1);
    expect(requests[0]!.url).toEqual(`${BASE_URL}/v2/namespaces/test`);
    expect(requests[0]!.body).toEqual({
      upsert_rows: [{ id: 1, vector: 'AAAAPwAAoL8AAEBA' }],
      upsert_columns: { id: [2], vector: ['AACAPw=='] },
      patch_rows: [{ id: 3, vector: [1.0, 2.0] }],
    });
    expect(params.upsert_rows![0]!.vector).toBe(vector);
  });

  test('leaves other requests alone', async () => {
    const { client, requests } = capturingClient();
    await client.namespace('test').query({ rank_by: ['vector', 'ANN', [1.0, 2.0]], top_k: 1 });
    expect(requests[0]!.body.rank_by).toEqual(['vector', 'ANN', [1.0, 2.0]]);
  });

  test('encodes retried writes the same way', async () => {
    const bodies: any[] = [];
    let calls = 0;
    const fetch = async (_url: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
      bodies.push(JSON.parse(init.body as string));
      if (calls++ === 0) return new Response('{}', { status: 500 });
      return new Response(JSON.stringify(WRITE_OK_BODY), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    };
    const client = new Turbopuffer({ baseURL: BASE_URL, apiKey: 'tpuf_A1...', fetch, compression: false });
    await client.namespace('test').write({ upsert_rows: [{ id: 1, vector: [1.0] }] }, { maxRetries: 1 });

    expect(bodies).toEqual([
      { upsert_rows: [{ id: 1, vector: 'AACAPw==' }] },
      { upsert_rows: [{ id: 1, vector: 'AACAPw==' }] },
    ]);
  });
});
