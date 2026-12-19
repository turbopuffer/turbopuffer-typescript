# Turbopuffer

Types:

- <code><a href="./src/resources/top-level.ts">NamespaceSummary</a></code>

Methods:

- <code title="get /v1/namespaces">client.<a href="./src/index.ts">namespaces</a>({ ...params }) -> NamespaceSummariesNamespacePage</code>

# Namespaces

Types:

- <code><a href="./src/resources/namespaces.ts">AggregationGroup</a></code>
- <code><a href="./src/resources/namespaces.ts">AttributeEmbed</a></code>
- <code><a href="./src/resources/namespaces.ts">AttributeEmbedConfig</a></code>
- <code><a href="./src/resources/namespaces.ts">AttributeSchema</a></code>
- <code><a href="./src/resources/namespaces.ts">AttributeSchemaConfig</a></code>
- <code><a href="./src/resources/namespaces.ts">AttributeSchemaDrop</a></code>
- <code><a href="./src/resources/namespaces.ts">AttributeType</a></code>
- <code><a href="./src/resources/namespaces.ts">Bm25ClauseParams</a></code>
- <code><a href="./src/resources/namespaces.ts">BranchFromNamespaceParams</a></code>
- <code><a href="./src/resources/namespaces.ts">Columns</a></code>
- <code><a href="./src/resources/namespaces.ts">ContainsAllTokensFilterParams</a></code>
- <code><a href="./src/resources/namespaces.ts">ContainsAnyTokenFilterParams</a></code>
- <code><a href="./src/resources/namespaces.ts">CopyFromNamespaceCancellation</a></code>
- <code><a href="./src/resources/namespaces.ts">CopyFromNamespaceOperation</a></code>
- <code><a href="./src/resources/namespaces.ts">CopyFromNamespaceOperationResult</a></code>
- <code><a href="./src/resources/namespaces.ts">CopyFromNamespaceParams</a></code>
- <code><a href="./src/resources/namespaces.ts">DecayParams</a></code>
- <code><a href="./src/resources/namespaces.ts">DistanceMetric</a></code>
- <code><a href="./src/resources/namespaces.ts">EmbedParams</a></code>
- <code><a href="./src/resources/namespaces.ts">Encryption</a></code>
- <code><a href="./src/resources/namespaces.ts">FullTextSearch</a></code>
- <code><a href="./src/resources/namespaces.ts">FullTextSearchConfig</a></code>
- <code><a href="./src/resources/namespaces.ts">FuzzyMaxEditDistance</a></code>
- <code><a href="./src/resources/namespaces.ts">FuzzyParams</a></code>
- <code><a href="./src/resources/namespaces.ts">HighlightConfigParams</a></code>
- <code><a href="./src/resources/namespaces.ts">HighlightFragmentBy</a></code>
- <code><a href="./src/resources/namespaces.ts">HighlightOffsetUnits</a></code>
- <code><a href="./src/resources/namespaces.ts">ID</a></code>
- <code><a href="./src/resources/namespaces.ts">IncludeAttributes</a></code>
- <code><a href="./src/resources/namespaces.ts">Language</a></code>
- <code><a href="./src/resources/namespaces.ts">Limit</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceMetadata</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceMetadataPatch</a></code>
- <code><a href="./src/resources/namespaces.ts">OperationError</a></code>
- <code><a href="./src/resources/namespaces.ts">PinningConfig</a></code>
- <code><a href="./src/resources/namespaces.ts">QueryBilling</a></code>
- <code><a href="./src/resources/namespaces.ts">QueryPerformance</a></code>
- <code><a href="./src/resources/namespaces.ts">RerankLimit</a></code>
- <code><a href="./src/resources/namespaces.ts">RerankModelParams</a></code>
- <code><a href="./src/resources/namespaces.ts">Row</a></code>
- <code><a href="./src/resources/namespaces.ts">RrfParams</a></code>
- <code><a href="./src/resources/namespaces.ts">SaturateParams</a></code>
- <code><a href="./src/resources/namespaces.ts">ShardingConfig</a></code>
- <code><a href="./src/resources/namespaces.ts">SparseDistanceMetric</a></code>
- <code><a href="./src/resources/namespaces.ts">Tokenizer</a></code>
- <code><a href="./src/resources/namespaces.ts">Vector</a></code>
- <code><a href="./src/resources/namespaces.ts">VectorEncoding</a></code>
- <code><a href="./src/resources/namespaces.ts">WriteBilling</a></code>
- <code><a href="./src/resources/namespaces.ts">WritePerformance</a></code>
- <code><a href="./src/resources/namespaces.ts">WriteResult</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceBranchFromResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceCopyFromResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceDeleteAllResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceExplainQueryResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceHintCacheWarmResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceMultiQueryResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceQueryResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceRecallResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceSchemaResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceStartCopyFromResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceUpdateSchemaResponse</a></code>
- <code><a href="./src/resources/namespaces.ts">NamespaceWriteResponse</a></code>

Methods:

- <code title="post /v2/namespaces/{namespace}?stainless_overload=branchFrom">client.namespaces.<a href="./src/resources/namespaces.ts">branchFrom</a>({ ...params }) -> NamespaceBranchFromResponse</code>
- <code title="delete /v1/namespaces/{namespace}/operations/{token}?stainless_overload=cancelCopyFrom">client.namespaces.<a href="./src/resources/namespaces.ts">cancelCopyFrom</a>(token, { ...params }) -> CopyFromNamespaceCancellation</code>
- <code title="post /v2/namespaces/{namespace}?stainless_overload=copyFrom">client.namespaces.<a href="./src/resources/namespaces.ts">copyFrom</a>({ ...params }) -> NamespaceCopyFromResponse</code>
- <code title="delete /v2/namespaces/{namespace}">client.namespaces.<a href="./src/resources/namespaces.ts">deleteAll</a>({ ...params }) -> NamespaceDeleteAllResponse</code>
- <code title="post /v2/namespaces/{namespace}/explain_query">client.namespaces.<a href="./src/resources/namespaces.ts">explainQuery</a>({ ...params }) -> NamespaceExplainQueryResponse</code>
- <code title="get /v1/namespaces/{namespace}/hint_cache_warm">client.namespaces.<a href="./src/resources/namespaces.ts">hintCacheWarm</a>({ ...params }) -> NamespaceHintCacheWarmResponse</code>
- <code title="get /v2/namespaces/{namespace}/metadata">client.namespaces.<a href="./src/resources/namespaces.ts">metadata</a>({ ...params }) -> NamespaceMetadata</code>
- <code title="post /v2/namespaces/{namespace}/query?stainless_overload=multiQuery">client.namespaces.<a href="./src/resources/namespaces.ts">multiQuery</a>({ ...params }) -> NamespaceMultiQueryResponse</code>
- <code title="get /v1/namespaces/{namespace}/operations/{token}?stainless_overload=pollCopyFrom">client.namespaces.<a href="./src/resources/namespaces.ts">pollCopyFrom</a>(token, { ...params }) -> CopyFromNamespaceOperation</code>
- <code title="post /v2/namespaces/{namespace}/query">client.namespaces.<a href="./src/resources/namespaces.ts">query</a>({ ...params }) -> NamespaceQueryResponse</code>
- <code title="post /v1/namespaces/{namespace}/_debug/recall">client.namespaces.<a href="./src/resources/namespaces.ts">recall</a>({ ...params }) -> NamespaceRecallResponse</code>
- <code title="get /v1/namespaces/{namespace}/schema">client.namespaces.<a href="./src/resources/namespaces.ts">schema</a>({ ...params }) -> NamespaceSchemaResponse</code>
- <code title="post /v2/namespaces/{namespace}/async?stainless_overload=startCopyFrom">client.namespaces.<a href="./src/resources/namespaces.ts">startCopyFrom</a>({ ...params }) -> NamespaceStartCopyFromResponse</code>
- <code title="patch /v1/namespaces/{namespace}/metadata">client.namespaces.<a href="./src/resources/namespaces.ts">updateMetadata</a>({ ...params }) -> NamespaceMetadata</code>
- <code title="post /v1/namespaces/{namespace}/schema">client.namespaces.<a href="./src/resources/namespaces.ts">updateSchema</a>({ ...params }) -> NamespaceUpdateSchemaResponse</code>
- <code title="post /v2/namespaces/{namespace}">client.namespaces.<a href="./src/resources/namespaces.ts">write</a>({ ...params }) -> NamespaceWriteResponse</code>
