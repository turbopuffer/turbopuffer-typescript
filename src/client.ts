// File generated from our OpenAPI spec by Stainless. See CONTRIBUTING.md for details.

import type { RequestInit, RequestInfo, BodyInit } from './internal/builtin-types';
import type { HTTPMethod, PromiseOrValue, MergedRequestInit, FinalizedRequestInit } from './internal/types';
import { uuid4 } from './internal/utils/uuid';
import { validatePositiveInteger, isAbsoluteURL, safeJSON } from './internal/utils/values';
import { sleep } from './internal/utils/sleep';
export type { Logger, LogLevel } from './internal/utils/log';
import { castToError, isAbortError } from './internal/errors';
import type { APIResponseProps } from './internal/parse';
import { getPlatformHeaders } from './internal/detect-platform';
import * as Shims from './internal/shims';
import * as Opts from './internal/request-options';
import { RequestObservation, traceableFetch, type RequestObserver, type Timings } from './internal/observer';
import { stringifyQuery } from './internal/utils/query';
import { VERSION } from './version';
import * as Errors from './core/error';
import * as Pagination from './core/pagination';
import {
  AbstractPage,
  type NamespacePageParams,
  NamespacePageResponse,
  type OperationPageParams,
  OperationPageResponse,
} from './core/pagination';
import * as Uploads from './core/uploads';
import * as API from './resources/index';
import * as TopLevelAPI from './resources/top-level';
import { NamespaceSummariesNamespacePage, NamespaceSummary, NamespacesParams } from './resources/top-level';
import { APIPromise } from './core/api-promise';
import {
  AggregationGroup,
  AttributeEmbed,
  AttributeEmbedConfig,
  AttributeSchema,
  AttributeSchemaConfig,
  AttributeSchemaDrop,
  AttributeType,
  Bm25ClauseParams,
  BranchFromNamespaceParams,
  Columns,
  ContainsAllTokensFilterParams,
  ContainsAnyTokenFilterParams,
  CopyFromNamespaceOperation,
  CopyFromNamespaceOperationResult,
  CopyFromNamespaceParams,
  DecayParams,
  DistanceMetric,
  EmbedParams,
  Encryption,
  FullTextSearch,
  FullTextSearchConfig,
  FuzzyMaxEditDistance,
  FuzzyParams,
  HighlightConfigParams,
  HighlightFragmentBy,
  HighlightOffsetUnits,
  ID,
  IncludeAttributes,
  Language,
  Limit,
  NamespaceBranchFromParams,
  NamespaceBranchFromResponse,
  NamespaceCopyFromParams,
  NamespaceCopyFromResponse,
  NamespaceDeleteAllParams,
  NamespaceDeleteAllResponse,
  NamespaceExplainQueryParams,
  NamespaceExplainQueryResponse,
  NamespaceHintCacheWarmParams,
  NamespaceHintCacheWarmResponse,
  NamespaceListOperationsParams,
  NamespaceMetadata,
  NamespaceMetadataParams,
  NamespaceMetadataPatch,
  NamespaceMultiQueryParams,
  NamespaceMultiQueryResponse,
  NamespacePollCopyFromParams,
  NamespaceQueryParams,
  NamespaceQueryResponse,
  NamespaceRecallParams,
  NamespaceRecallResponse,
  NamespaceSchemaParams,
  NamespaceSchemaResponse,
  NamespaceStartCopyFromParams,
  NamespaceStartCopyFromResponse,
  NamespaceUpdateMetadataParams,
  NamespaceUpdateSchemaParams,
  NamespaceUpdateSchemaResponse,
  NamespaceWriteParams,
  NamespaceWriteResponse,
  Namespace,
  OperationError,
  OperationSummariesOperationPage,
  OperationSummary,
  PinningConfig,
  QueryBilling,
  QueryPerformance,
  RerankLimit,
  RerankModelParams,
  Row,
  RrfParams,
  SaturateParams,
  ShardingConfig,
  SparseDistanceMetric,
  Tokenizer,
  Vector,
  VectorEncoding,
  WriteBilling,
  WritePerformance,
  WriteResult,
} from './resources/namespaces';
import { type Fetch } from './internal/builtin-types';
import { HeadersLike, NullableHeaders, buildHeaders } from './internal/headers';
import { FinalRequestOptions, RequestOptions } from './internal/request-options';
import { readEnv } from './internal/utils/env';
import {
  type LogLevel,
  type Logger,
  formatRequestDetails,
  loggerFor,
  parseLogLevel,
} from './internal/utils/log';
import { isEmptyObj } from './internal/utils/values';
import { compress } from './internal/custom/compress';
import * as RespondAsync from './internal/custom/respond-async';
import * as Vectors from './internal/custom/vectors';
import { TurbopufferObserver, telemetryBuffer } from './internal/custom/telemetry';
import { makeFetch } from '#fetch';

export interface ClientOptions {
  /**
   * API key used for authentication.
   */
  apiKey?: string | undefined;

  /**
   * The turbopuffer region to use.
   */
  region?: string | null | undefined;

  defaultNamespace?: string | null | undefined;

  /**
   * Override the default base URL for the API, e.g., "https://api.example.com/v2/"
   *
   * Defaults to process.env['TURBOPUFFER_BASE_URL'].
   */
  baseURL?: string | null | undefined;

  /**
   * The maximum amount of time (in milliseconds) that the client should wait for a response
   * from the server before timing out a single request.
   *
   * Note that request timeouts are retried by default, so in a worst-case scenario you may wait
   * much longer than this timeout before the promise succeeds or fails.
   *
   * @unit milliseconds
   */
  timeout?: number | undefined;
  /**
   * The maximum amount of time (in milliseconds) that the client should wait for a socket
   * to be established.
   *
   * WARNING: This parameter is only supported when using the default fetch
   * implementation in Node and Deno.
   */
  connectTimeout?: number | undefined;
  /**
   * The maximum amount of time (in milliseconds) that the client should keep open a socket without
   * active connections.
   *
   * WARNING: This parameter is only supported when using the default fetch
   * implementation in Node and Deno.
   */
  idleTimeout?: number | undefined;
  /**
   * Whether to compress the request body and accept compressed responses.
   *
   * Defaults to false.
   */
  compression?: boolean | undefined;
  /**
   * Whether to report the client's own request timings to turbopuffer, attached to later requests.
   *
   * Defaults to process.env['TURBOPUFFER_TELEMETRY'], or false if it isn't set.
   */
  telemetry?: boolean | undefined;
  /**
   * Additional `RequestInit` options to be passed to `fetch` calls.
   * Properties will be overridden by per-request `fetchOptions`.
   */
  fetchOptions?: MergedRequestInit | undefined;

  /**
   * Specify a custom `fetch` function implementation.
   *
   * If not provided, we expect that `fetch` is defined globally.
   */
  fetch?: Fetch | undefined;

  /**
   * The maximum number of times that the client will retry a request in case of a
   * temporary failure, like a network error or a 5XX error from the server.
   *
   * @default 4
   */
  maxRetries?: number | undefined;

  /**
   * Default headers to include with every request to the API.
   *
   * These can be removed in individual requests by explicitly setting the
   * header to `null` in request options.
   */
  defaultHeaders?: HeadersLike | undefined;

  /**
   * Default query parameters to include with every request to the API.
   *
   * These can be removed in individual requests by explicitly setting the
   * param to `undefined` in request options.
   */
  defaultQuery?: Record<string, string | undefined> | undefined;

  /**
   * Set the log level.
   *
   * Defaults to process.env['TURBOPUFFER_LOG'] or 'warn' if it isn't set.
   */
  logLevel?: LogLevel | undefined;

  /**
   * Set the logger.
   *
   * Defaults to globalThis.console.
   */
  logger?: Logger | undefined;
}

// 30 min in ms
const retryAfterLimitMs = 60 * 1000 * 30;

/**
 * API Client for interfacing with the Turbopuffer API.
 */
export class Turbopuffer {
  apiKey: string;
  region: string | null;
  defaultNamespace: string | null;

  readonly baseURL: string;
  maxRetries: number;
  timeout: number;
  logger: Logger;
  logLevel: LogLevel | undefined;
  fetchOptions: MergedRequestInit | undefined;
  compression: boolean;

  private fetch: Fetch;
  #encoder: Opts.RequestEncoder;
  protected idempotencyHeader?: string;
  private _options: ClientOptions;
  /** Observes requests, such as to record their timings. Custom code installs it. */
  protected _observer?: RequestObserver | undefined;

  /**
   * API Client for interfacing with the Turbopuffer API.
   *
   * @param {string | undefined} [opts.apiKey=process.env['TURBOPUFFER_API_KEY'] ?? undefined]
   * @param {string | null | undefined} [opts.region=process.env['TURBOPUFFER_REGION'] ?? null]
   * @param {string | null | undefined} [opts.defaultNamespace]
   * @param {string} [opts.baseURL=process.env['TURBOPUFFER_BASE_URL'] ?? https://{region}.turbopuffer.com] - Override the default base URL for the API.
   * @param {number} [opts.timeout=1 minute] - The maximum amount of time (in milliseconds) the client will wait for a response before timing out.
   * @param {MergedRequestInit} [opts.fetchOptions] - Additional `RequestInit` options to be passed to `fetch` calls.
   * @param {Fetch} [opts.fetch] - Specify a custom `fetch` function implementation.
   * @param {number} [opts.maxRetries=4] - The maximum number of times the client will retry a request.
   * @param {HeadersLike} opts.defaultHeaders - Default headers to include with every request to the API.
   * @param {Record<string, string | undefined>} opts.defaultQuery - Default query parameters to include with every request to the API.
   */
  constructor({
    baseURL = readEnv('TURBOPUFFER_BASE_URL'),
    apiKey = readEnv('TURBOPUFFER_API_KEY'),
    region = readEnv('TURBOPUFFER_REGION') ?? null,
    defaultNamespace = null,
    ...opts
  }: ClientOptions = {}) {
    if (apiKey === undefined) {
      throw new Errors.TurbopufferError(
        "The TURBOPUFFER_API_KEY environment variable is missing or empty; either provide it, or instantiate the Turbopuffer client with an apiKey option, like new Turbopuffer({ apiKey: 'tpuf_A1...' }).",
      );
    }

    const options: ClientOptions = {
      apiKey,
      region,
      defaultNamespace,
      ...opts,
      baseURL,
    };

    baseURL = baseURL || 'https://{region}.turbopuffer.com';
    const hasRegionPlaceholder = baseURL.includes('{region}');
    if (hasRegionPlaceholder) {
      if (region === null) {
        throw new Errors.TurbopufferError(
          `region is required, but not set (baseURL has a {region} placeholder: ${baseURL})`,
        );
      }
      baseURL = baseURL.replace('{region}', region);
    } else if (region !== null) {
      throw new Errors.TurbopufferError(
        `region is set, but would be ignored (baseURL does not contain {region} placeholder: ${baseURL})`,
      );
    }

    this.baseURL = baseURL;
    this.timeout = options.timeout ?? Turbopuffer.DEFAULT_TIMEOUT /* 1 minute */;
    this.logger = options.logger ?? console;
    const defaultLogLevel = 'warn';
    // Set default logLevel early so that we can log a warning in parseLogLevel.
    this.logLevel = defaultLogLevel;
    this.logLevel =
      parseLogLevel(options.logLevel, 'ClientOptions.logLevel', this) ??
      parseLogLevel(readEnv('TURBOPUFFER_LOG'), "process.env['TURBOPUFFER_LOG']", this) ??
      defaultLogLevel;
    this.fetchOptions = options.fetchOptions;
    this.compression = options.compression === undefined ? false : options.compression;
    this.maxRetries = options.maxRetries ?? 4;
    this.fetch =
      options.fetch ??
      traceableFetch(
        makeFetch({
          connectTimeout: options.connectTimeout ?? 10 * 1000,
          connectionIdleTimeout: options.idleTimeout ?? 60 * 1000,
        }),
      );
    this.#encoder = Opts.FallbackEncoder;

    // Always installed, since it also fills in the client performance fields of responses.
    const telemetry = telemetryBuffer(options.telemetry, apiKey, this.baseURL, this);
    // Copies keep the resolved setting instead of reading the environment again.
    options.telemetry = telemetry !== undefined;
    this._observer = new TurbopufferObserver(telemetry);

    const customHeadersEnv = readEnv('TURBOPUFFER_CUSTOM_HEADERS');
    if (customHeadersEnv) {
      const parsed: Record<string, string> = {};
      for (const line of customHeadersEnv.split('\n')) {
        const colon = line.indexOf(':');
        if (colon >= 0) {
          parsed[line.substring(0, colon).trim()] = line.substring(colon + 1).trim();
        }
      }
      options.defaultHeaders = { ...parsed, ...options.defaultHeaders };
    }

    this._options = options;

    this.apiKey = apiKey;
    this.region = region;
    this.defaultNamespace = defaultNamespace;
  }

  /**
   * Create a new client instance re-using the same options given to the current client with optional overriding.
   */
  withOptions(options: Partial<ClientOptions>): this {
    const client = new (this.constructor as any as new (props: ClientOptions) => typeof this)({
      ...this._options,
      maxRetries: this.maxRetries,
      timeout: this.timeout,
      logger: this.logger,
      logLevel: this.logLevel,
      fetch: this.fetch,
      fetchOptions: this.fetchOptions,
      apiKey: this.apiKey,
      region: this.region,
      defaultNamespace: this.defaultNamespace,
      ...options,
    });
    return client;
  }

  /**
   * Construct a namespace resource.
   */
  namespace(namespace: string) {
    return new API.Namespace(this.withOptions({ defaultNamespace: namespace }));
  }
  /**
   * Check whether the base URL is set to its default.
   */
  #baseURLOverridden(): boolean {
    return this.baseURL !== 'https://{region}.turbopuffer.com';
  }

  /**
   * List namespaces. See https://turbopuffer.com/docs/namespaces.
   */
  namespaces(
    query: TopLevelAPI.NamespacesParams | null | undefined = {},
    options?: RequestOptions,
  ): Pagination.PagePromise<NamespaceSummariesNamespacePage, TopLevelAPI.NamespaceSummary> {
    return this.getAPIList('/v1/namespaces', Pagination.NamespacePage<TopLevelAPI.NamespaceSummary>, {
      query,
      ...options,
    });
  }

  protected defaultQuery(): Record<string, string | undefined> | undefined {
    return this._options.defaultQuery;
  }

  protected validateHeaders({ values, nulls }: NullableHeaders) {
    return;
  }

  protected async authHeaders(opts: FinalRequestOptions): Promise<NullableHeaders | undefined> {
    return buildHeaders([{ Authorization: `Bearer ${this.apiKey}` }]);
  }

  /**
   * Basic re-implementation of `qs.stringify` for primitive types.
   */
  protected stringifyQuery(query: object | Record<string, unknown>): string {
    return stringifyQuery(query);
  }

  private getUserAgent(): string {
    return `${this.constructor.name}/JS ${VERSION}`;
  }

  protected defaultIdempotencyKey(): string {
    return `stainless-node-retry-${uuid4()}`;
  }

  protected makeStatusError(
    status: number,
    error: Object,
    message: string | undefined,
    headers: Headers,
  ): Errors.APIError {
    return Errors.APIError.generate(status, error, message, headers);
  }

  buildURL(
    path: string,
    query: Record<string, unknown> | null | undefined,
    defaultBaseURL?: string | undefined,
  ): string {
    const baseURL = (!this.#baseURLOverridden() && defaultBaseURL) || this.baseURL;
    const url =
      isAbsoluteURL(path) ?
        new URL(path)
      : new URL(baseURL + (baseURL.endsWith('/') && path.startsWith('/') ? path.slice(1) : path));

    const defaultQuery = this.defaultQuery();
    const pathQuery = Object.fromEntries(url.searchParams);
    if (!isEmptyObj(defaultQuery) || !isEmptyObj(pathQuery)) {
      query = { ...pathQuery, ...defaultQuery, ...query };
    }

    if (typeof query === 'object' && query && !Array.isArray(query)) {
      url.search = this.stringifyQuery(query);
    }

    return url.toString();
  }

  /**
   * Used as a callback for mutating the given `FinalRequestOptions` object.
   */
  protected async prepareOptions(options: FinalRequestOptions): Promise<void> {
    RespondAsync.prepareOptions(options);
    Vectors.prepareOptions(options);
  }

  /**
   * Used as a callback for mutating the given `RequestInit` object.
   *
   * This is useful for cases where you want to add certain headers based off of
   * the request properties, e.g. `method` or `url`.
   */
  protected async prepareRequest(
    request: RequestInit,
    { url, options }: { url: string; options: FinalRequestOptions },
  ): Promise<void> {}

  get<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('get', path, opts);
  }

  post<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('post', path, opts);
  }

  patch<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('patch', path, opts);
  }

  put<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('put', path, opts);
  }

  delete<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('delete', path, opts);
  }

  private methodRequest<Rsp>(
    method: HTTPMethod,
    path: string,
    opts?: PromiseOrValue<RequestOptions>,
  ): APIPromise<Rsp> {
    return this.request(
      Promise.resolve(opts).then((opts) => {
        return { method, path, ...opts };
      }),
    );
  }

  request<Rsp>(
    options: PromiseOrValue<FinalRequestOptions>,
    remainingRetries: number | null = null,
  ): APIPromise<Rsp> {
    return new APIPromise(this, this.makeRequest(options, remainingRetries, undefined));
  }

  private async makeRequest(
    optionsInput: PromiseOrValue<FinalRequestOptions>,
    retriesRemaining: number | null,
    retryOfRequestLogID: string | undefined,
    observation?: RequestObservation,
  ): Promise<APIResponseProps> {
    const options = await optionsInput;
    const maxRetries = options.maxRetries ?? this.maxRetries;
    if (retriesRemaining == null) {
      retriesRemaining = maxRetries;
    }
    observation ??= RequestObservation.start(this, this._observer, options);
    observation.startAttempt(maxRetries - retriesRemaining);

    await this.prepareOptions(options);

    const { req, url, timeout } = await this.buildRequest(options, {
      retryCount: maxRetries - retriesRemaining,
      timings: observation.timings,
    });

    await this.prepareRequest(req, { url, options });

    /** Not an API request ID, just for correlating local log entries. */
    const requestLogID = 'log_' + ((Math.random() * (1 << 24)) | 0).toString(16).padStart(6, '0');
    const retryLogStr = retryOfRequestLogID === undefined ? '' : `, retryOf: ${retryOfRequestLogID}`;
    const startTime = Date.now();

    loggerFor(this).debug(
      `[${requestLogID}] sending request`,
      formatRequestDetails({
        retryOfRequestLogID,
        method: options.method,
        url,
        options,
        headers: req.headers,
      }),
    );

    if (options.signal?.aborted) {
      throw observation.fail(new Errors.APIUserAbortError());
    }

    const controller = new AbortController();
    observation.beforeSend(url, req);
    let response = await observation
      .dispatch(this.fetch, () => this.fetchWithTimeout(url, req, timeout, controller))
      .catch(castToError);
    const headersTime = Date.now();

    if (response instanceof globalThis.Error) {
      const retryMessage = `retrying, ${retriesRemaining} attempts remaining`;
      if (options.signal?.aborted) {
        throw observation.fail(new Errors.APIUserAbortError(), response);
      }
      // detect native connection timeout errors
      // deno throws "TypeError: error sending request for url (https://example/): client error (Connect): tcp connect error: Operation timed out (os error 60): Operation timed out (os error 60)"
      // undici throws "TypeError: fetch failed" with cause "ConnectTimeoutError: Connect Timeout Error (attempted address: example:443, timeout: 1ms)"
      // others do not provide enough information to distinguish timeouts from other connection errors
      const isTimeout =
        isAbortError(response) ||
        /timed? ?out/i.test(String(response) + ('cause' in response ? String(response.cause) : ''));
      if (retriesRemaining) {
        observation.onError(response);
        loggerFor(this).info(
          `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} - ${retryMessage}`,
        );
        loggerFor(this).debug(
          `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} (${retryMessage})`,
          formatRequestDetails({
            retryOfRequestLogID,
            url,
            durationMs: headersTime - startTime,
            message: response.message,
          }),
        );
        return this.retryRequest(
          options,
          retriesRemaining,
          retryOfRequestLogID ?? requestLogID,
          undefined,
          observation,
        );
      }
      loggerFor(this).info(
        `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} - error; no more retries left`,
      );
      loggerFor(this).debug(
        `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} (error; no more retries left)`,
        formatRequestDetails({
          retryOfRequestLogID,
          url,
          durationMs: headersTime - startTime,
          message: response.message,
        }),
      );
      if (isTimeout) {
        throw observation.fail(new Errors.APIConnectionTimeoutError(), response);
      }
      throw observation.fail(new Errors.APIConnectionError({ cause: response }), response);
    }

    observation.onResponse(response);

    const responseInfo = `[${requestLogID}${retryLogStr}] ${req.method} ${url} ${
      response.ok ? 'succeeded' : 'failed'
    } with status ${response.status} in ${headersTime - startTime}ms`;

    if (!response.ok) {
      const shouldRetry = await this.shouldRetry(response);
      if (retriesRemaining && shouldRetry) {
        const retryMessage = `retrying, ${retriesRemaining} attempts remaining`;

        // We don't need the body of this response.
        await Shims.CancelReadableStream(response.body);
        loggerFor(this).info(`${responseInfo} - ${retryMessage}`);
        loggerFor(this).debug(
          `[${requestLogID}] response error (${retryMessage})`,
          formatRequestDetails({
            retryOfRequestLogID,
            url: response.url,
            status: response.status,
            headers: response.headers,
            durationMs: headersTime - startTime,
          }),
        );
        return this.retryRequest(
          options,
          retriesRemaining,
          retryOfRequestLogID ?? requestLogID,
          response.headers,
          observation,
        );
      }

      const retryMessage = shouldRetry ? `error; no more retries left` : `error; not retryable`;

      loggerFor(this).info(`${responseInfo} - ${retryMessage}`);

      const errText = await response.text().catch((err: any) => castToError(err).message);
      observation.bodyRead();
      const errJSON = safeJSON(errText) as any;
      const errMessage = errJSON ? undefined : errText;

      loggerFor(this).debug(
        `[${requestLogID}] response error (${retryMessage})`,
        formatRequestDetails({
          retryOfRequestLogID,
          url: response.url,
          status: response.status,
          headers: response.headers,
          message: errMessage,
          durationMs: Date.now() - startTime,
        }),
      );

      const err = this.makeStatusError(response.status, errJSON, errMessage, response.headers);
      throw observation.fail(err);
    }

    loggerFor(this).info(responseInfo);
    loggerFor(this).debug(
      `[${requestLogID}] response start`,
      formatRequestDetails({
        retryOfRequestLogID,
        url: response.url,
        status: response.status,
        headers: response.headers,
        durationMs: headersTime - startTime,
      }),
    );

    try {
      response = await RespondAsync.maybePoll(this, response, url, options, observation);
    } catch (err) {
      // Polling happens after the attempts, which would otherwise end the request.
      throw observation.fail(err);
    }

    return { response, options, controller, requestLogID, retryOfRequestLogID, startTime, observation };
  }

  getAPIList<Item, PageClass extends Pagination.AbstractPage<Item> = Pagination.AbstractPage<Item>>(
    path: string,
    Page: new (...args: any[]) => PageClass,
    opts?: PromiseOrValue<RequestOptions>,
  ): Pagination.PagePromise<PageClass, Item> {
    return this.requestAPIList(
      Page,
      opts && 'then' in opts ?
        opts.then((opts) => ({ method: 'get', path, ...opts }))
      : { method: 'get', path, ...opts },
    );
  }

  requestAPIList<
    Item = unknown,
    PageClass extends Pagination.AbstractPage<Item> = Pagination.AbstractPage<Item>,
  >(
    Page: new (...args: ConstructorParameters<typeof Pagination.AbstractPage>) => PageClass,
    options: PromiseOrValue<FinalRequestOptions>,
  ): Pagination.PagePromise<PageClass, Item> {
    const request = this.makeRequest(options, null, undefined);
    return new Pagination.PagePromise<PageClass, Item>(this as any as Turbopuffer, request, Page);
  }

  async fetchWithTimeout(
    url: RequestInfo,
    init: RequestInit | undefined,
    ms: number,
    controller: AbortController,
  ): Promise<Response> {
    const { signal, method, ...options } = init || {};
    const abort = this._makeAbort(controller);
    if (signal) signal.addEventListener('abort', abort, { once: true });

    const timeout = setTimeout(abort, ms);

    const isReadableBody =
      ((globalThis as any).ReadableStream && options.body instanceof (globalThis as any).ReadableStream) ||
      (typeof options.body === 'object' && options.body !== null && Symbol.asyncIterator in options.body);

    const fetchOptions: RequestInit = {
      signal: controller.signal as any,
      ...(isReadableBody ? { duplex: 'half' } : {}),
      method: 'GET',
      ...options,
    };
    if (method) {
      // Custom methods like 'patch' need to be uppercased
      // See https://github.com/nodejs/undici/issues/2294
      fetchOptions.method = method.toUpperCase();
    }

    try {
      // use undefined this binding; fetch errors if bound to something else in browser/cloudflare
      return await this.fetch.call(undefined, url, fetchOptions);
    } finally {
      clearTimeout(timeout);
    }
  }

  private async shouldRetry(response: Response): Promise<boolean> {
    // Note this is not a standard header.
    const shouldRetryHeader = response.headers.get('x-should-retry');

    // If the server explicitly says whether or not to retry, obey.
    if (shouldRetryHeader === 'true') return true;
    if (shouldRetryHeader === 'false') return false;

    // Retry on request timeouts.
    if (response.status === 408) return true;

    // Retry on lock timeouts.
    if (response.status === 409) return true;

    // Retry on rate limits.
    if (response.status === 429) return true;

    // Retry internal errors.
    if (response.status >= 500) return true;

    return false;
  }

  private async retryRequest(
    options: FinalRequestOptions,
    retriesRemaining: number,
    requestLogID: string,
    responseHeaders?: Headers | undefined,
    observation?: RequestObservation,
  ): Promise<APIResponseProps> {
    let timeoutMillis: number | undefined;

    // Note the `retry-after-ms` header may not be standard, but is a good idea and we'd like proactive support for it.
    const retryAfterMillisHeader = responseHeaders?.get('retry-after-ms');
    if (retryAfterMillisHeader) {
      const timeoutMs = parseFloat(retryAfterMillisHeader);
      if (!Number.isNaN(timeoutMs)) {
        timeoutMillis = timeoutMs;
      }
    }

    // About the Retry-After header: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Retry-After
    const retryAfterHeader = responseHeaders?.get('retry-after');
    if (retryAfterHeader && !timeoutMillis) {
      const timeoutSeconds = parseFloat(retryAfterHeader);
      if (!Number.isNaN(timeoutSeconds)) {
        timeoutMillis = timeoutSeconds * 1000;
      } else {
        timeoutMillis = Date.parse(retryAfterHeader) - Date.now();
      }
    }

    // If the API asks us to wait a certain amount of time (and it's a reasonable amount),
    // just do what it says, but otherwise calculate a default
    if (!(timeoutMillis && 0 <= timeoutMillis && timeoutMillis < retryAfterLimitMs)) {
      const maxRetries = options.maxRetries ?? this.maxRetries;
      timeoutMillis = this.calculateDefaultRetryTimeoutMillis(retriesRemaining, maxRetries);
    }
    await sleep(timeoutMillis);

    return this.makeRequest(options, retriesRemaining - 1, requestLogID, observation);
  }

  private calculateDefaultRetryTimeoutMillis(retriesRemaining: number, maxRetries: number): number {
    const initialRetryDelay = 0.25;
    const maxRetryDelay = 8.0;

    const numRetries = maxRetries - retriesRemaining;

    // Apply exponential backoff, but not more than the max.
    const sleepSeconds = Math.min(initialRetryDelay * Math.pow(2, numRetries), maxRetryDelay);

    // Apply some jitter, take up to at most 25 percent of the retry time.
    const jitter = 1 - Math.random() * 0.25;

    return sleepSeconds * jitter * 1000;
  }

  async buildRequest(
    inputOptions: FinalRequestOptions,
    { retryCount = 0, timings }: { retryCount?: number; timings?: Timings | undefined } = {},
  ): Promise<{ req: FinalizedRequestInit; url: string; timeout: number }> {
    const options = { ...inputOptions };
    const { method, path, query, defaultBaseURL } = options;

    const url = this.buildURL(path!, query as Record<string, unknown>, defaultBaseURL);
    if ('timeout' in options) validatePositiveInteger('timeout', options.timeout);
    options.timeout = options.timeout ?? this.timeout;
    if (timings) timings.serializeBegin = performance.now();
    let content = this.buildBody({ options });
    if (timings) timings.serializeEnd = performance.now();
    const compressBegin = performance.now();
    let compressEnd = compressBegin; // overwritten later if we actually compress
    if (this.compression) {
      const compressed = await compress(content);
      if (compressed.body !== content.body) compressEnd = performance.now();
      content = compressed;
    }
    if (timings) {
      timings.extra['compress_begin'] = compressBegin;
      timings.extra['compress_end'] = compressEnd;
    }
    const { bodyHeaders, body } = content;
    const reqHeaders = await this.buildHeaders({ options: inputOptions, method, bodyHeaders, retryCount });

    const req: FinalizedRequestInit = {
      method,
      headers: reqHeaders,
      ...(options.signal && { signal: options.signal }),
      ...((globalThis as any).ReadableStream &&
        body instanceof (globalThis as any).ReadableStream && { duplex: 'half' }),
      ...(body && { body }),
      ...((this.fetchOptions as any) ?? {}),
      ...((options.fetchOptions as any) ?? {}),
    };

    return { req, url, timeout: options.timeout };
  }

  private async buildHeaders({
    options,
    method,
    bodyHeaders,
    retryCount,
  }: {
    options: FinalRequestOptions;
    method: HTTPMethod;
    bodyHeaders: HeadersLike;
    retryCount: number;
  }): Promise<Headers> {
    let idempotencyHeaders: HeadersLike = {};
    if (this.idempotencyHeader && method !== 'get') {
      if (!options.idempotencyKey) options.idempotencyKey = this.defaultIdempotencyKey();
      idempotencyHeaders[this.idempotencyHeader] = options.idempotencyKey;
    }

    const headers = buildHeaders([
      idempotencyHeaders,
      {
        Accept: 'application/json',
        'Accept-Encoding': this.compression ? 'gzip' : 'identity',
        'User-Agent': this.getUserAgent(),
        'X-Stainless-Retry-Count': String(retryCount),
        ...(options.timeout ? { 'X-Stainless-Timeout': String(Math.trunc(options.timeout / 1000)) } : {}),
        ...getPlatformHeaders(),
      },
      await this.authHeaders(options),
      this._options.defaultHeaders,
      bodyHeaders,
      options.headers,
    ]);

    this.validateHeaders(headers);

    return headers.values;
  }

  private _makeAbort(controller: AbortController) {
    // note: we can't just inline this method inside `fetchWithTimeout()` because then the closure
    //       would capture all request options, and cause a memory leak.
    return () => controller.abort();
  }

  private buildBody({ options }: { options: FinalRequestOptions }): {
    bodyHeaders: HeadersLike;
    body: BodyInit | undefined;
  } {
    const { body, headers: rawHeaders } = options;
    if (!body) {
      // A resource method always passes a `body` key when its operation defines a
      // request body, even if the caller omitted an optional body param. Keep the
      // content-type for those, and only elide it for operations with no body at
      // all (e.g. GET/DELETE).
      if (body == null && 'body' in options) {
        return this.#encoder({ body, headers: buildHeaders([rawHeaders]) });
      }
      return { bodyHeaders: undefined, body: undefined };
    }
    const headers = buildHeaders([rawHeaders]);
    if (
      // Pass raw type verbatim
      ArrayBuffer.isView(body) ||
      body instanceof ArrayBuffer ||
      body instanceof DataView ||
      (typeof body === 'string' &&
        // Preserve legacy string encoding behavior for now
        headers.values.has('content-type')) ||
      // `Blob` is superset of `File`
      ((globalThis as any).Blob && body instanceof (globalThis as any).Blob) ||
      // `FormData` -> `multipart/form-data`
      body instanceof FormData ||
      // `URLSearchParams` -> `application/x-www-form-urlencoded`
      body instanceof URLSearchParams ||
      // Send chunked stream (each chunk has own `length`)
      ((globalThis as any).ReadableStream && body instanceof (globalThis as any).ReadableStream)
    ) {
      return { bodyHeaders: undefined, body: body as BodyInit };
    } else if (
      typeof body === 'object' &&
      (Symbol.asyncIterator in body ||
        (Symbol.iterator in body && 'next' in body && typeof body.next === 'function'))
    ) {
      return { bodyHeaders: undefined, body: Shims.ReadableStreamFrom(body as AsyncIterable<Uint8Array>) };
    } else if (
      typeof body === 'object' &&
      headers.values.get('content-type') === 'application/x-www-form-urlencoded'
    ) {
      return {
        bodyHeaders: { 'content-type': 'application/x-www-form-urlencoded' },
        body: this.stringifyQuery(body),
      };
    } else {
      return this.#encoder({ body, headers });
    }
  }

  static Turbopuffer = this;
  static DEFAULT_TIMEOUT = 60000; // 1 minute

  static TurbopufferError = Errors.TurbopufferError;
  static APIError = Errors.APIError;
  static APIConnectionError = Errors.APIConnectionError;
  static APIConnectionTimeoutError = Errors.APIConnectionTimeoutError;
  static APIUserAbortError = Errors.APIUserAbortError;
  static NotFoundError = Errors.NotFoundError;
  static ConflictError = Errors.ConflictError;
  static RateLimitError = Errors.RateLimitError;
  static BadRequestError = Errors.BadRequestError;
  static AuthenticationError = Errors.AuthenticationError;
  static InternalServerError = Errors.InternalServerError;
  static PermissionDeniedError = Errors.PermissionDeniedError;
  static UnprocessableEntityError = Errors.UnprocessableEntityError;

  static toFile = Uploads.toFile;
}

Turbopuffer.Namespace = Namespace;

export declare namespace Turbopuffer {
  export type RequestOptions = Opts.RequestOptions;

  export import NamespacePage = Pagination.NamespacePage;
  export {
    type NamespacePageParams as NamespacePageParams,
    type NamespacePageResponse as NamespacePageResponse,
  };

  export import OperationPage = Pagination.OperationPage;
  export {
    type OperationPageParams as OperationPageParams,
    type OperationPageResponse as OperationPageResponse,
  };

  export {
    type NamespaceSummary as NamespaceSummary,
    type NamespaceSummariesNamespacePage as NamespaceSummariesNamespacePage,
    type NamespacesParams as NamespacesParams,
  };

  export {
    Namespace as Namespace,
    type AggregationGroup as AggregationGroup,
    type AttributeEmbed as AttributeEmbed,
    type AttributeEmbedConfig as AttributeEmbedConfig,
    type AttributeSchema as AttributeSchema,
    type AttributeSchemaConfig as AttributeSchemaConfig,
    type AttributeSchemaDrop as AttributeSchemaDrop,
    type AttributeType as AttributeType,
    type Bm25ClauseParams as Bm25ClauseParams,
    type BranchFromNamespaceParams as BranchFromNamespaceParams,
    type Columns as Columns,
    type ContainsAllTokensFilterParams as ContainsAllTokensFilterParams,
    type ContainsAnyTokenFilterParams as ContainsAnyTokenFilterParams,
    type CopyFromNamespaceOperation as CopyFromNamespaceOperation,
    type CopyFromNamespaceOperationResult as CopyFromNamespaceOperationResult,
    type CopyFromNamespaceParams as CopyFromNamespaceParams,
    type DecayParams as DecayParams,
    type DistanceMetric as DistanceMetric,
    type EmbedParams as EmbedParams,
    type Encryption as Encryption,
    type FullTextSearch as FullTextSearch,
    type FullTextSearchConfig as FullTextSearchConfig,
    type FuzzyMaxEditDistance as FuzzyMaxEditDistance,
    type FuzzyParams as FuzzyParams,
    type HighlightConfigParams as HighlightConfigParams,
    type HighlightFragmentBy as HighlightFragmentBy,
    type HighlightOffsetUnits as HighlightOffsetUnits,
    type ID as ID,
    type IncludeAttributes as IncludeAttributes,
    type Language as Language,
    type Limit as Limit,
    type NamespaceMetadata as NamespaceMetadata,
    type NamespaceMetadataPatch as NamespaceMetadataPatch,
    type OperationError as OperationError,
    type OperationSummary as OperationSummary,
    type PinningConfig as PinningConfig,
    type QueryBilling as QueryBilling,
    type QueryPerformance as QueryPerformance,
    type RerankLimit as RerankLimit,
    type RerankModelParams as RerankModelParams,
    type Row as Row,
    type RrfParams as RrfParams,
    type SaturateParams as SaturateParams,
    type ShardingConfig as ShardingConfig,
    type SparseDistanceMetric as SparseDistanceMetric,
    type Tokenizer as Tokenizer,
    type Vector as Vector,
    type VectorEncoding as VectorEncoding,
    type WriteBilling as WriteBilling,
    type WritePerformance as WritePerformance,
    type WriteResult as WriteResult,
    type NamespaceBranchFromResponse as NamespaceBranchFromResponse,
    type NamespaceCopyFromResponse as NamespaceCopyFromResponse,
    type NamespaceDeleteAllResponse as NamespaceDeleteAllResponse,
    type NamespaceExplainQueryResponse as NamespaceExplainQueryResponse,
    type NamespaceHintCacheWarmResponse as NamespaceHintCacheWarmResponse,
    type NamespaceMultiQueryResponse as NamespaceMultiQueryResponse,
    type NamespaceQueryResponse as NamespaceQueryResponse,
    type NamespaceRecallResponse as NamespaceRecallResponse,
    type NamespaceSchemaResponse as NamespaceSchemaResponse,
    type NamespaceStartCopyFromResponse as NamespaceStartCopyFromResponse,
    type NamespaceUpdateSchemaResponse as NamespaceUpdateSchemaResponse,
    type NamespaceWriteResponse as NamespaceWriteResponse,
    type OperationSummariesOperationPage as OperationSummariesOperationPage,
    type NamespaceBranchFromParams as NamespaceBranchFromParams,
    type NamespaceCopyFromParams as NamespaceCopyFromParams,
    type NamespaceDeleteAllParams as NamespaceDeleteAllParams,
    type NamespaceExplainQueryParams as NamespaceExplainQueryParams,
    type NamespaceHintCacheWarmParams as NamespaceHintCacheWarmParams,
    type NamespaceListOperationsParams as NamespaceListOperationsParams,
    type NamespaceMetadataParams as NamespaceMetadataParams,
    type NamespaceMultiQueryParams as NamespaceMultiQueryParams,
    type NamespacePollCopyFromParams as NamespacePollCopyFromParams,
    type NamespaceQueryParams as NamespaceQueryParams,
    type NamespaceRecallParams as NamespaceRecallParams,
    type NamespaceSchemaParams as NamespaceSchemaParams,
    type NamespaceStartCopyFromParams as NamespaceStartCopyFromParams,
    type NamespaceUpdateMetadataParams as NamespaceUpdateMetadataParams,
    type NamespaceUpdateSchemaParams as NamespaceUpdateSchemaParams,
    type NamespaceWriteParams as NamespaceWriteParams,
  };
}
