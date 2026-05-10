'use strict';

const assert = require('assert');

const GrafanaClient = require('./index');
const { GrafanaApiError } = require('./index');

async function main() {
  const seenRequests = [];

  const client = new GrafanaClient({
    baseUrl: 'https://grafana.internal',
    apiKey: 'test-token',
    organizationId: 7,
    headers: {
      'X-Test-Header': 'sdk',
    },
  });

  client.httpClient.request = async (config) => {
    seenRequests.push(config);

    if (config.url === '/health' && config.method === 'GET') {
      return {
        status: 200,
        data: { database: 'ok' },
        headers: {},
      };
    }

    if (config.url === '/search' && config.method === 'GET') {
      return {
        status: 200,
        data: [{ uid: 'payments', title: 'Payments Overview' }],
        headers: {},
      };
    }

    if (config.url === '/dashboards/db' && config.method === 'POST') {
      return {
        status: 200,
        data: { status: 'success', uid: config.data.dashboard.uid },
        headers: {},
      };
    }

    if (config.url === '/annotations' && config.method === 'GET') {
      return {
        status: 200,
        data: [{ id: 1, text: 'deploy' }],
        headers: {},
      };
    }

    if (config.url === '/dashboards/uid/missing') {
      return {
        status: 404,
        statusText: 'Not Found',
        data: { message: 'dashboard not found' },
        headers: {},
      };
    }

    return {
      status: 500,
      data: { message: `Unhandled route: ${config.method} ${config.url}` },
      headers: {},
    };
  };

  const health = await client.getHealth();
  assert.deepStrictEqual(health, { database: 'ok' });

  const dashboards = await client.getDashboards({
    query: 'payments',
    type: 'dash-db',
  });
  assert.strictEqual(dashboards[0].uid, 'payments');

  const result = await client.createDashboard(
    {
      uid: 'latency',
      title: 'Latency',
      panels: [],
    },
    2,
    true,
    'ship it'
  );
  assert.deepStrictEqual(result, { status: 'success', uid: 'latency' });

  const annotations = await client.getAnnotations({ limit: 1 });
  assert.strictEqual(annotations.length, 1);

  await assert.rejects(
    () => client.getDashboard('missing'),
    (error) => {
      assert.ok(error instanceof GrafanaApiError);
      assert.strictEqual(error.statusCode, 404);
      assert.strictEqual(error.body.message, 'dashboard not found');
      return true;
    }
  );

  const defaultHeaders = {
    ...(client.httpClient.defaults.headers.common || {}),
    ...client.httpClient.defaults.headers,
  };
  assert.strictEqual(defaultHeaders.Authorization, 'Bearer test-token');
  assert.strictEqual(defaultHeaders['X-Grafana-Org-Id'], '7');
  assert.strictEqual(defaultHeaders['X-Test-Header'], 'sdk');
  assert.deepStrictEqual(seenRequests[2].data.dashboard.uid, 'latency');

  const previousEnv = process.env.GRAFANA_API_KEY;
  const previousUrl = process.env.GRAFANA_URL;
  process.env.GRAFANA_API_KEY = 'env-token';
  process.env.GRAFANA_URL = 'https://grafana.internal';
  const envClient = GrafanaClient.fromEnv();
  assert.ok(envClient instanceof GrafanaClient);
  if (previousUrl === undefined) {
    delete process.env.GRAFANA_URL;
  } else {
    process.env.GRAFANA_URL = previousUrl;
  }
  if (previousEnv === undefined) {
    delete process.env.GRAFANA_API_KEY;
  } else {
    process.env.GRAFANA_API_KEY = previousEnv;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
