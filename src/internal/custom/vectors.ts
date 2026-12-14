/**
 * Base64 encoding of dense vectors.
 *
 * Writes send each vector as a base64 string of its elements as little-endian
 * `f32`s instead of as a JSON array of numbers, like the Python and Rust SDKs.
 * That's less than half the size, and faster for the API to parse. The API
 * takes this encoding for every vector type, including `f16` and `i8` ones.
 *
 * Encoded attributes are `vector`, and any other attribute that the write's
 * `schema` gives an ANN index, except for vector arrays (`[]` types), which
 * don't take base64 yet. Only upserts are encoded: the API rejects dense
 * vectors in patches outright, so encoding them would gain nothing.
 *
 * A `Float32Array` (or another typed array) is accepted anywhere a vector is,
 * and always encoded or converted, because `JSON.stringify` would otherwise
 * serialize it as an object. In patches it's converted to a plain array of
 * numbers, so that the API returns its proper error about patching vectors.
 *
 * Reads aren't decoded: query results have arrays of numbers unless the query
 * sets `vector_encoding: 'base64'`, in which case the API encodes the elements
 * in the vector's own type. `decodeVector` decodes those.
 */

import { TurbopufferError } from '../../core/error';
import type { Columns, ID, NamespaceWriteParams, Row, Vector } from '../../resources/namespaces';
import { type FinalRequestOptions } from '../request-options';
import { fromBase64, toBase64 } from '../utils/base64';

/**
 * A typed array of numbers that can be written as a vector. Elements are
 * converted to `f32` before they're sent.
 */
export type TypedArrayVector =
  | Float32Array
  | Float64Array
  | Int8Array
  | Uint8Array
  | Uint8ClampedArray
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array;

/**
 * A vector as it can be passed to a write: an array of numbers, a typed array
 * like `Float32Array`, or an already base64-encoded string.
 */
export type VectorInput = Vector | TypedArrayVector;

type Without<T, K extends PropertyKey> = { [P in keyof T as P extends K ? never : P]: T[P] };

/**
 * A row for a write. Like `Row`, but `vector` can also be a typed array.
 */
export type WriteRow = Without<Row, 'vector' | '$dist'> & {
  id: ID;
  vector?: VectorInput;
};

/**
 * Columns for a write. Like `Columns`, but each `vector` can also be a typed
 * array.
 */
export type WriteColumns = Without<Columns, 'vector'> & {
  id: Array<ID>;
  vector?: Array<VectorInput> | Array<number> | string;
};

/**
 * The parameters of `Namespace.write`. Like `NamespaceWriteParams`, but
 * vectors can also be typed arrays like `Float32Array`.
 */
export type WriteParams = Omit<
  NamespaceWriteParams,
  'upsert_rows' | 'patch_rows' | 'upsert_columns' | 'patch_columns'
> & {
  upsert_rows?: Array<WriteRow>;
  patch_rows?: Array<WriteRow>;
  upsert_columns?: WriteColumns;
  patch_columns?: WriteColumns;
};

/** The element type of a vector encoded by the API. */
export type VectorDtype = 'f32' | 'f16' | 'i8';

const WRITE_PATH = /^\/v2\/namespaces\/[^/]+$/;

/**
 * Encodes the vectors of a namespace write. Leaves every other request alone.
 */
export function prepareOptions(options: FinalRequestOptions): void {
  if (options.method !== 'post' || !WRITE_PATH.test(options.path)) return;
  const body = options.body;
  if (!isPlainObject(body)) return;
  options.body = encodeWriteBody(body);
}

/**
 * Returns a copy of a write body with its vectors base64-encoded. Never
 * mutates `body`: the body, row arrays, and changed rows are shallow-copied.
 * Encoding is idempotent, so a retried body is left as it is.
 */
export function encodeWriteBody(body: Record<string, unknown>): Record<string, unknown> {
  const keys = vectorKeys(body['schema']);
  let result: Record<string, unknown> | undefined;
  const set = (key: string, value: unknown) => {
    result ??= { ...body };
    result[key] = value;
  };

  // Patches can't contain dense vectors (the API rejects them), so they aren't
  // encoded. Typed arrays in them are still converted to plain arrays.
  const rowKeys = [
    ['upsert_rows', encodeValue],
    ['patch_rows', toPlainValue],
  ] as const;
  const columnKeys = [
    ['upsert_columns', encodeValue],
    ['patch_columns', toPlainValue],
  ] as const;

  for (const [key, convert] of rowKeys) {
    const rows = body[key];
    if (!Array.isArray(rows)) continue;
    let encoded: unknown[] | undefined;
    rows.forEach((row, i) => {
      if (!isPlainObject(row)) return;
      const next = encodeAttributes(row, keys, false, convert);
      if (next !== row) {
        encoded ??= rows.slice();
        encoded[i] = next;
      }
    });
    if (encoded) set(key, encoded);
  }

  for (const [key, convert] of columnKeys) {
    const columns = body[key];
    if (!isPlainObject(columns)) continue;
    const next = encodeAttributes(columns, keys, true, convert);
    if (next !== columns) set(key, next);
  }

  return result ?? body;
}

/**
 * Converts the vector attributes of a row, or of columns when `columnar`, with
 * `convert`. Returns `attrs` itself when nothing changed.
 */
function encodeAttributes(
  attrs: Record<string, unknown>,
  keys: Set<string>,
  columnar: boolean,
  convert: (value: unknown) => unknown,
): Record<string, unknown> {
  let result: Record<string, unknown> | undefined;
  for (const key of keys) {
    if (!(key in attrs)) continue;
    const value = attrs[key];
    let next: unknown;
    if (columnar) {
      // A flat array of numbers for a whole column (every document's elements
      // back to back) is only taken as an array of numbers, so only arrays of
      // vectors are encoded.
      if (!Array.isArray(value)) continue;
      let encoded: unknown[] | undefined;
      value.forEach((v, i) => {
        const e = convert(v);
        if (e !== v) {
          encoded ??= value.slice();
          encoded[i] = e;
        }
      });
      next = encoded ?? value;
    } else {
      next = convert(value);
    }
    if (next !== value) {
      result ??= { ...attrs };
      result[key] = next;
    }
  }
  return result ?? attrs;
}

/**
 * Encodes a value that's a non-empty array of numbers or a typed array,
 * leaving anything else, like `null` or a string, as it is.
 */
function encodeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    if (value.length === 0 || !value.every((e) => typeof e === 'number')) return value;
    return encodeVector(value);
  }
  if (isNumericTypedArray(value)) {
    // An empty typed array would serialize as `{}`.
    if (value.length === 0) return [];
    return encodeVector(value);
  }
  return value;
}

/** Converts a typed array to a plain array of numbers, leaving anything else as it is. */
function toPlainValue(value: unknown): unknown {
  return isNumericTypedArray(value) ? Array.from(value) : value;
}

/**
 * Encodes a vector as standard, padded base64 of its elements as
 * little-endian `f32`s.
 */
export function encodeVector(vector: ArrayLike<number> | TypedArrayVector): string {
  let bytes: Uint8Array;
  if (LITTLE_ENDIAN) {
    const f32 = vector instanceof Float32Array ? vector : Float32Array.from(vector as ArrayLike<number>);
    bytes = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength);
  } else {
    // A `Float32Array` uses the platform's byte order, so write each element
    // little-endian explicitly.
    bytes = new Uint8Array(vector.length * 4);
    const view = new DataView(bytes.buffer);
    for (let i = 0; i < vector.length; i++) view.setFloat32(i * 4, vector[i]!, true);
  }

  const Buffer = (globalThis as any).Buffer;
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  return toBase64(bytes);
}

/**
 * Decodes a vector returned by a query. A base64 string (from a query with
 * `vector_encoding: 'base64'`) is decoded as little-endian elements of
 * `dtype`, which is the type of the vector attribute: `f32` (the default),
 * `f16`, or `i8`. An array of numbers is converted as it is.
 */
export function decodeVector(value: string | ArrayLike<number>, dtype: VectorDtype = 'f32'): Float32Array {
  if (typeof value !== 'string') return Float32Array.from(value);

  const bytes = fromBase64(value);
  const width =
    dtype === 'f32' ? 4
    : dtype === 'f16' ? 2
    : dtype === 'i8' ? 1
    : 0;
  if (width === 0) throw new TurbopufferError(`unknown vector dtype: ${dtype}`);
  if (bytes.byteLength % width !== 0) {
    throw new TurbopufferError(
      `base64 vector has ${bytes.byteLength} bytes, which isn't a multiple of ${width} for ${dtype}`,
    );
  }

  const length = bytes.byteLength / width;
  if (dtype === 'f32' && LITTLE_ENDIAN) {
    // Copy into a fresh, aligned buffer.
    return new Float32Array(bytes.slice().buffer);
  }

  const out = new Float32Array(length);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let i = 0; i < length; i++) {
    out[i] =
      dtype === 'f32' ? view.getFloat32(i * 4, true)
      : dtype === 'f16' ? halfToFloat(view.getUint16(i * 2, true))
      : view.getInt8(i);
  }
  return out;
}

/** Converts IEEE 754 half precision bits to a number. */
function halfToFloat(bits: number): number {
  const sign = bits & 0x8000 ? -1 : 1;
  const exponent = (bits >> 10) & 0x1f;
  const fraction = bits & 0x3ff;
  if (exponent === 0) return sign * fraction * 2 ** -24;
  if (exponent === 0x1f) return fraction ? NaN : sign * Infinity;
  return sign * (1 + fraction / 1024) * 2 ** (exponent - 15);
}

/** The attributes to encode: `vector`, plus non-array attributes with an ANN index. */
function vectorKeys(schema: unknown): Set<string> {
  const keys = new Set(['vector']);
  if (!isPlainObject(schema)) return keys;
  for (const [name, config] of Object.entries(schema)) {
    if (!isPlainObject(config)) continue;
    const { ann, type } = config;
    if (ann === undefined || ann === null || ann === false) continue;
    if (typeof type === 'string' && type.startsWith('[]')) continue;
    keys.add(name);
  }
  return keys;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !ArrayBuffer.isView(value);
}

function isNumericTypedArray(value: unknown): value is TypedArrayVector {
  return (
    ArrayBuffer.isView(value) &&
    !(value instanceof DataView) &&
    !(typeof BigInt64Array !== 'undefined' && value instanceof BigInt64Array) &&
    !(typeof BigUint64Array !== 'undefined' && value instanceof BigUint64Array)
  );
}

const LITTLE_ENDIAN = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
