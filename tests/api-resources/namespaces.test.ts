// File generated from our OpenAPI spec by Stainless. See CONTRIBUTING.md for details.

import Turbopuffer from '@turbopuffer/turbopuffer';

const client = new Turbopuffer({
  apiKey: 'tpuf_A1...',
  baseURL: process.env['TEST_API_BASE_URL'] ?? 'http://127.0.0.1:4010',
});

describe('resource namespaces', () => {
  // Mock server tests are disabled
  test.skip('branchFrom: only required params', async () => {
    const responsePromise = client.namespaces.branchFrom({
      namespace: 'namespace',
      source_namespace: 'source_namespace',
    });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('branchFrom: required and optional params', async () => {
    const response = await client.namespaces.branchFrom({
      namespace: 'namespace',
      source_namespace: 'source_namespace',
    });
  });

  // Mock server tests are disabled
  test.skip('copyFrom: only required params', async () => {
    const responsePromise = client.namespaces.copyFrom({
      namespace: 'namespace',
      source_namespace: 'source_namespace',
    });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('copyFrom: required and optional params', async () => {
    const response = await client.namespaces.copyFrom({
      namespace: 'namespace',
      source_namespace: 'source_namespace',
      dest_encryption: {
        key_name: 'key_name',
        mode: 'customer-managed',
        encryption_context: { foo: 'string' },
      },
      source_api_key: 'source_api_key',
      source_region: 'source_region',
    });
  });

  // Mock server tests are disabled
  test.skip('deleteAll: only required params', async () => {
    const responsePromise = client.namespaces.deleteAll({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('deleteAll: required and optional params', async () => {
    const response = await client.namespaces.deleteAll({ namespace: 'namespace' });
  });

  // Mock server tests are disabled
  test.skip('explainQuery: only required params', async () => {
    const responsePromise = client.namespaces.explainQuery({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('explainQuery: required and optional params', async () => {
    const response = await client.namespaces.explainQuery({
      namespace: 'namespace',
      aggregate_by: { foo: 'bar' },
      compute_attributes: { foo: 'bar' },
      consistency: { level: 'strong' },
      distance_metric: 'cosine_distance',
      exclude_attributes: ['string'],
      filters: {},
      group_by: [{}],
      include_attributes: true,
      limit: 0,
      offset: 0,
      rank_by: {},
      top_k: 0,
      vector_encoding: 'float',
    });
  });

  // Mock server tests are disabled
  test.skip('hintCacheWarm: only required params', async () => {
    const responsePromise = client.namespaces.hintCacheWarm({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('hintCacheWarm: required and optional params', async () => {
    const response = await client.namespaces.hintCacheWarm({ namespace: 'namespace' });
  });

  // Mock server tests are disabled
  test.skip('listOperations: only required params', async () => {
    const responsePromise = client.namespaces.listOperations({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('listOperations: required and optional params', async () => {
    const response = await client.namespaces.listOperations({
      namespace: 'namespace',
      cursor: 'cursor',
      page_size: 1,
    });
  });

  // Mock server tests are disabled
  test.skip('metadata: only required params', async () => {
    const responsePromise = client.namespaces.metadata({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('metadata: required and optional params', async () => {
    const response = await client.namespaces.metadata({ namespace: 'namespace' });
  });

  // Mock server tests are disabled
  test.skip('multiQuery: only required params', async () => {
    const responsePromise = client.namespaces.multiQuery({ namespace: 'namespace', queries: [{}] });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('multiQuery: required and optional params', async () => {
    const response = await client.namespaces.multiQuery({
      namespace: 'namespace',
      queries: [
        {
          aggregate_by: { foo: 'bar' },
          compute_attributes: { foo: 'bar' },
          distance_metric: 'cosine_distance',
          exclude_attributes: ['string'],
          filters: {},
          group_by: [{}],
          include_attributes: true,
          limit: 0,
          offset: 0,
          rank_by: {},
          top_k: 0,
        },
      ],
      consistency: { level: 'strong' },
      limit: 0,
      offset: 0,
      rerank_by: {},
      vector_encoding: 'float',
    });
  });

  // Mock server tests are disabled
  test.skip('pollCopyFrom: only required params', async () => {
    const responsePromise = client.namespaces.pollCopyFrom('token', { namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('pollCopyFrom: required and optional params', async () => {
    const response = await client.namespaces.pollCopyFrom('token', { namespace: 'namespace' });
  });

  // Mock server tests are disabled
  test.skip('query: only required params', async () => {
    const responsePromise = client.namespaces.query({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('query: required and optional params', async () => {
    const response = await client.namespaces.query({
      namespace: 'namespace',
      aggregate_by: { foo: 'bar' },
      compute_attributes: { foo: 'bar' },
      consistency: { level: 'strong' },
      distance_metric: 'cosine_distance',
      exclude_attributes: ['string'],
      filters: {},
      group_by: [{}],
      include_attributes: true,
      limit: 0,
      offset: 0,
      rank_by: {},
      rerank_by: {
        attribute: 'attribute',
        model: 'model',
        query: 'query',
      },
      top_k: 0,
      vector_encoding: 'float',
    });
  });

  // Mock server tests are disabled
  test.skip('recall: only required params', async () => {
    const responsePromise = client.namespaces.recall({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('recall: required and optional params', async () => {
    const response = await client.namespaces.recall({
      namespace: 'namespace',
      filters: {},
      include_ground_truth: true,
      num: 0,
      rank_by: {},
      top_k: 0,
    });
  });

  // Mock server tests are disabled
  test.skip('schema: only required params', async () => {
    const responsePromise = client.namespaces.schema({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('schema: required and optional params', async () => {
    const response = await client.namespaces.schema({ namespace: 'namespace' });
  });

  // Mock server tests are disabled
  test.skip('startCopyFrom: only required params', async () => {
    const responsePromise = client.namespaces.startCopyFrom({
      namespace: 'namespace',
      source_namespace: 'source_namespace',
    });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('startCopyFrom: required and optional params', async () => {
    const response = await client.namespaces.startCopyFrom({
      namespace: 'namespace',
      source_namespace: 'source_namespace',
      dest_encryption: {
        key_name: 'key_name',
        mode: 'customer-managed',
        encryption_context: { foo: 'string' },
      },
      source_api_key: 'source_api_key',
      source_region: 'source_region',
    });
  });

  // Mock server tests are disabled
  test.skip('updateMetadata: only required params', async () => {
    const responsePromise = client.namespaces.updateMetadata({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('updateMetadata: required and optional params', async () => {
    const response = await client.namespaces.updateMetadata({
      namespace: 'namespace',
      pinning: true,
      read_only: true,
    });
  });

  // Mock server tests are disabled
  test.skip('updateSchema: only required params', async () => {
    const responsePromise = client.namespaces.updateSchema({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('updateSchema: required and optional params', async () => {
    const response = await client.namespaces.updateSchema({
      namespace: 'namespace',
      schema: { foo: 'string' },
    });
  });

  // Mock server tests are disabled
  test.skip('write: only required params', async () => {
    const responsePromise = client.namespaces.write({ namespace: 'namespace' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  // Mock server tests are disabled
  test.skip('write: required and optional params', async () => {
    const response = await client.namespaces.write({
      namespace: 'namespace',
      branch_from_namespace: 'string',
      copy_from_namespace: 'string',
      create_namespace: true,
      delete_by_filter: {},
      delete_by_filter_allow_partial: true,
      delete_condition: {},
      deletes: ['182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e'],
      disable_backpressure: true,
      distance_metric: 'cosine_distance',
      encryption: {
        key_name: 'key_name',
        mode: 'customer-managed',
        encryption_context: { foo: 'string' },
      },
      patch_by_filter: {
        filters: {},
        patch: { foo: 'bar' },
      },
      patch_by_filter_allow_partial: true,
      patch_columns: { id: ['182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e'], vector: [[0]] },
      patch_condition: {},
      patch_rows: [{ id: '182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e', vector: [0] }],
      return_affected_ids: true,
      schema: { foo: 'string' },
      sharding: { num_shards: 1 },
      upsert_columns: { id: ['182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e'], vector: [[0]] },
      upsert_condition: {},
      upsert_rows: [{ id: '182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e', vector: [0] }],
    });
  });
});
